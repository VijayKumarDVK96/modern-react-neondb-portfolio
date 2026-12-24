import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  api,
  type Certification,
  type Contact,
  type Education,
  type Experience,
  type Project,
  type Skill,
  type SkillCategory,
  type Specialization,
} from '../lib/api'

/**
 * Generic TanStack Query CRUD mutation factory.
 * Keeps cache invalidation consistent across all portfolio entities with zero duplication.
 */
function createCrudMutations<TItem, TCreate, TUpdate>(
  queryKey: readonly string[],
  fns: {
    create: (input: TCreate) => Promise<TItem>
    update: (id: number, input: TUpdate) => Promise<TItem>
    remove: (id: number) => Promise<void>
  },
) {
  return function useEntityMutations() {
    const queryClient = useQueryClient()
    const invalidate = () => queryClient.invalidateQueries({ queryKey })

    const create = useMutation({
      mutationFn: fns.create,
      onSuccess: invalidate,
    })

    const update = useMutation({
      mutationFn: ({ id, data }: { id: number; data: TUpdate }) => fns.update(id, data),
      onSuccess: invalidate,
    })

    const remove = useMutation({
      mutationFn: fns.remove,
      onSuccess: invalidate,
    })

    return { create, update, remove }
  }
}

export const useProjectMutations = createCrudMutations<
  Project,
  Parameters<typeof api.createProject>[0],
  Parameters<typeof api.updateProject>[1]
>(['projects'], {
  create: api.createProject,
  update: api.updateProject,
  remove: api.deleteProject,
})

export const useSkillCategoryMutations = createCrudMutations<
  SkillCategory,
  { label: string; slug?: string; order?: number },
  { label?: string; order?: number }
>(['skill-categories'], {
  create: api.createSkillCategory,
  update: api.updateSkillCategory,
  remove: api.deleteSkillCategory,
})

export const useSkillMutations = createCrudMutations<
  Skill,
  Partial<Skill>,
  Partial<Skill>
>(['skills'], {
  create: api.createSkill,
  update: api.updateSkill,
  remove: api.deleteSkill,
})

export const useExperienceMutations = createCrudMutations<
  Experience,
  Partial<Experience>,
  Partial<Experience>
>(['experience'], {
  create: api.createExperience,
  update: api.updateExperience,
  remove: api.deleteExperience,
})

export const useEducationMutations = createCrudMutations<
  Education,
  Partial<Education>,
  Partial<Education>
>(['education'], {
  create: api.createEducation,
  update: api.updateEducation,
  remove: api.deleteEducation,
})

export const useCertificationMutations = createCrudMutations<
  Certification,
  Partial<Certification>,
  Partial<Certification>
>(['certifications'], {
  create: api.createCertification,
  update: api.updateCertification,
  remove: api.deleteCertification,
})

export const useSpecializationMutations = createCrudMutations<
  Specialization,
  Partial<Specialization>,
  Partial<Specialization>
>(['specializations'], {
  create: api.createSpecialization,
  update: api.updateSpecialization,
  remove: api.deleteSpecialization,
})

export function useUpdateContactMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: Partial<Omit<Contact, 'id' | 'updatedAt'>>) =>
      api.updateContact(input),
    onSuccess: (updated) => {
      queryClient.setQueryData(['contact'], updated)
      queryClient.invalidateQueries({ queryKey: ['contact'] })
    },
  })
}

export function useUploadAssetMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => api.uploadAsset(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] })
    },
  })
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (input: { currentPassword: string; newPassword: string }) =>
      api.changePassword(input),
  })
}
