import { create } from 'zustand';

export const useUIStore = create((set) => ({
  isCreatePostModalOpen: false,
  openCreatePostModal: () => set({ isCreatePostModalOpen: true }),
  closeCreatePostModal: () => set({ isCreatePostModalOpen: false }),
  toggleCreatePostModal: () =>
    set((state) => ({ isCreatePostModalOpen: !state.isCreatePostModalOpen })),
}));

export default useUIStore;