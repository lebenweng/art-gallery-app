import { apiClient } from '../api/apiClient'

export interface GalleryImage {
  id: number
  title: string
  description: string | null
  tags: string | null
  imageUrl: string
  uploaderName: string
  createdAt: string
  likeCount: number
  commentCount: number
}

export interface GalleryResponse {
  items: GalleryImage[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface ImageComment {
  id: number
  content: string
  userName: string
  createdAt: string
}

export interface CreateImageRequest {
  title: string
  prompt?: string
  description?: string
  tags?: string
  imageFile: File
}

export interface CreateImageResponse {
  id: number
  title: string
  imageUrl: string
}

export interface LikeResponse {
  imageId: number
  liked: boolean
  likeCount: number
}

export interface ImageDetail {
  id: number
  title: string
  uploaderId: number
  prompt: string | null
  description: string | null
  tags: string | null
  imageUrl: string
  uploaderName: string
  createdAt: string
  likeCount: number
  commentCount: number
  likedByCurrentUser: boolean
  comments: ImageComment[]
}

export interface GetImagesParams {
  page: number
  pageSize: number
  q?: string
}

export async function getImages(params: GetImagesParams): Promise<GalleryResponse> {
  const response = await apiClient.get<GalleryResponse>('/images', { params })
  return response.data
}

export async function getImageById(id: number): Promise<ImageDetail> {
  const response = await apiClient.get<ImageDetail>(`/images/${id}`)
  return response.data
}

export async function deleteImage(id: number): Promise<void> {
  await apiClient.delete(`/images/${id}`)
}

export async function createImage(request: CreateImageRequest): Promise<CreateImageResponse> {
  const formData = new FormData()
  formData.append('title', request.title)
  formData.append('imageFile', request.imageFile)

  if (request.prompt) {
    formData.append('prompt', request.prompt)
  }

  if (request.description) {
    formData.append('description', request.description)
  }

  if (request.tags) {
    formData.append('tags', request.tags)
  }

  const response = await apiClient.post<CreateImageResponse>('/images', formData)
  return response.data
}

export async function likeImage(id: number): Promise<LikeResponse> {
  const response = await apiClient.post<LikeResponse>(`/images/${id}/likes`)
  return response.data
}

export async function unlikeImage(id: number): Promise<LikeResponse> {
  const response = await apiClient.delete<LikeResponse>(`/images/${id}/likes`)
  return response.data
}

export async function getComments(id: number): Promise<ImageComment[]> {
  const response = await apiClient.get<ImageComment[]>(`/images/${id}/comments`)
  return response.data
}

export async function addComment(id: number, content: string): Promise<ImageComment> {
  const response = await apiClient.post<ImageComment>(`/images/${id}/comments`, {
    content,
  })
  return response.data
}

export async function deleteComment(id: number, commentId: number): Promise<void> {
  await apiClient.delete(`/images/${id}/comments/${commentId}`)
}
