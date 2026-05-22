import Favorite from '@mui/icons-material/Favorite'
import FavoriteBorder from '@mui/icons-material/FavoriteBorder'
import ModeCommentOutlined from '@mui/icons-material/ModeCommentOutlined'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import {
  addComment,
  deleteImage,
  deleteComment,
  getComments,
  getImageById,
  likeImage,
  unlikeImage,
  type ImageComment,
  type ImageDetail,
} from '../services/imageService'

export function ImageDetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()

  const [image, setImage] = useState<ImageDetail | null>(null)
  const [comments, setComments] = useState<ImageComment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [commentContent, setCommentContent] = useState('')
  const [likeLoading, setLikeLoading] = useState(false)
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [deletingCommentId, setDeletingCommentId] = useState<number | null>(null)
  const [imageDeleting, setImageDeleting] = useState(false)

  useEffect(() => {
    let isCancelled = false

    async function loadImage() {
      setLoading(true)
      setError(null)

      const imageId = Number(id)

      if (!Number.isInteger(imageId) || imageId <= 0) {
        setError('Invalid image id.')
        setLoading(false)
        return
      }

      try {
        const [imageResponse, commentsResponse] = await Promise.all([
          getImageById(imageId),
          getComments(imageId),
        ])

        if (!isCancelled) {
          setImage({
            ...imageResponse,
            commentCount: commentsResponse.length,
          })
          setComments(commentsResponse)
        }
      } catch {
        if (!isCancelled) {
          setError('Image not found.')
        }
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }

    void loadImage()

    return () => {
      isCancelled = true
    }
  }, [id])

  const imageId = Number(id)
  const isImageOwner = Boolean(isAuthenticated && user && image && user.id === image.uploaderId)

  const redirectToLogin = () => {
    navigate('/login', { state: { from: location } })
  }

  const handleToggleLike = async () => {
    if (!image || !Number.isInteger(imageId) || imageId <= 0) {
      return
    }

    if (!isAuthenticated) {
      redirectToLogin()
      return
    }

    setLikeLoading(true)
    setActionError(null)

    try {
      const response = image.likedByCurrentUser
        ? await unlikeImage(imageId)
        : await likeImage(imageId)

      setImage((prev) =>
        prev
          ? {
              ...prev,
              likedByCurrentUser: response.liked,
              likeCount: response.likeCount,
            }
          : prev,
      )
    } catch {
      setActionError('Failed to update like status.')
    } finally {
      setLikeLoading(false)
    }
  }

  const refreshComments = async () => {
    if (!Number.isInteger(imageId) || imageId <= 0) {
      return
    }

    const commentsResponse = await getComments(imageId)
    setComments(commentsResponse)
    setImage((prev) =>
      prev
        ? {
            ...prev,
            commentCount: commentsResponse.length,
          }
        : prev,
    )
  }

  const handleAddComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!Number.isInteger(imageId) || imageId <= 0) {
      return
    }

    if (!isAuthenticated) {
      redirectToLogin()
      return
    }

    const content = commentContent.trim()
    if (!content) {
      setActionError('Comment cannot be empty.')
      return
    }

    setCommentSubmitting(true)
    setActionError(null)

    try {
      await addComment(imageId, content)
      setCommentContent('')
      await refreshComments()
    } catch {
      setActionError('Failed to add comment.')
    } finally {
      setCommentSubmitting(false)
    }
  }

  const handleDeleteComment = async (commentId: number) => {
    if (!Number.isInteger(imageId) || imageId <= 0) {
      return
    }

    setDeletingCommentId(commentId)
    setActionError(null)

    try {
      await deleteComment(imageId, commentId)
      await refreshComments()
    } catch {
      setActionError('Failed to delete comment.')
    } finally {
      setDeletingCommentId(null)
    }
  }

  const handleDeleteImage = async () => {
    if (!Number.isInteger(imageId) || imageId <= 0 || !isImageOwner) {
      return
    }

    if (!window.confirm('Are you sure you want to delete this image?')) {
      return
    }

    setImageDeleting(true)
    setActionError(null)

    try {
      await deleteImage(imageId)
      navigate('/')
    } catch {
      setActionError('Failed to delete image.')
    } finally {
      setImageDeleting(false)
    }
  }

  if (loading) {
    return (
      <Stack sx={{ alignItems: 'center', py: 8 }}>
        <CircularProgress />
      </Stack>
    )
  }

  if (error || !image) {
    return <Alert severity="error">{error ?? 'Image not found.'}</Alert>
  }

  const createdDate = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(image.createdAt))

  return (
    <Stack spacing={3}>
      <Box
        sx={{
          alignItems: 'start',
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: {
            xs: '1fr',
            md: 'minmax(0, 1.2fr) minmax(340px, 1fr)',
          },
        }}
      >
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Box
            component="img"
            src={image.imageUrl}
            sx={{ maxHeight: { xs: 460, md: 760 }, objectFit: 'cover', width: '100%' }}
          />
        </Paper>

        <Paper sx={{ borderRadius: 3, p: { xs: 2.2, sm: 2.8 } }}>
          <Stack spacing={2}>
            <Box>
              <Typography component="h2" variant="h4" sx={{ fontWeight: 700 }}>
                {image.title}
              </Typography>
              <Typography color="text.secondary">
                By {image.uploaderName}
              </Typography>
              <Typography color="text.secondary" variant="body2">
                Created: {createdDate}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 0.8,
              }}
            >
              {(image.tags ?? '')
                .split(',')
                .map((tag) => tag.trim())
                .filter(Boolean)
                .map((tag) => (
                  <Chip key={`${image.id}-${tag}`} label={tag} size="small" variant="outlined" />
                ))}
            </Box>

            {image.description && (
              <Box>
                <Typography sx={{ fontWeight: 600, mb: 0.5 }} variant="body2">
                  Description
                </Typography>
                <Typography>{image.description}</Typography>
              </Box>
            )}

            {image.prompt && (
              <Box>
                <Typography sx={{ fontWeight: 600, mb: 0.5 }} variant="body2">
                  Prompt
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  {image.prompt}
                </Typography>
              </Box>
            )}

            <Box
              sx={{
                bgcolor: 'rgba(37, 99, 235, 0.05)',
                borderRadius: 2,
                color: 'text.secondary',
                display: 'flex',
                gap: 3,
                p: 1.25,
              }}
            >
              <Box sx={{ alignItems: 'center', display: 'flex', gap: 0.5 }}>
                {image.likedByCurrentUser ? (
                  <Favorite color="error" fontSize="small" />
                ) : (
                  <FavoriteBorder fontSize="small" />
                )}
                <Typography variant="body2">{image.likeCount}</Typography>
              </Box>
              <Box sx={{ alignItems: 'center', display: 'flex', gap: 0.5 }}>
                <ModeCommentOutlined fontSize="small" />
                <Typography variant="body2">{image.commentCount}</Typography>
              </Box>
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                disabled={likeLoading}
                onClick={handleToggleLike}
                startIcon={image.likedByCurrentUser ? <Favorite /> : <FavoriteBorder />}
                sx={{ minWidth: 128 }}
                variant={image.likedByCurrentUser ? 'contained' : 'outlined'}
              >
                {image.likedByCurrentUser ? 'Unlike' : 'Like'}
              </Button>
              {isImageOwner && (
                <Button
                  color="error"
                  disabled={imageDeleting}
                  onClick={handleDeleteImage}
                  sx={{ minWidth: 148 }}
                  variant="outlined"
                >
                  {imageDeleting ? 'Deleting...' : 'Delete Image'}
                </Button>
              )}
            </Stack>

            {!isAuthenticated && (
              <Alert severity="info">
                Login to like and comment.{' '}
                <Link component={RouterLink} to="/login">
                  Go to Login
                </Link>
              </Alert>
            )}
          </Stack>
        </Paper>
      </Box>

      {actionError && <Alert severity="error">{actionError}</Alert>}

      <Paper elevation={0} sx={{ borderRadius: 3, p: { xs: 2.2, sm: 3 } }}>
        <Stack spacing={2}>
          <Typography variant="h6">Comments</Typography>
          <Divider />

          {isAuthenticated && (
            <Box component="form" onSubmit={handleAddComment}>
              <Stack spacing={1.5}>
                <TextField
                  fullWidth
                  label="Add a comment"
                  multiline
                  onChange={(event) => setCommentContent(event.target.value)}
                  placeholder="Share your thoughts"
                  value={commentContent}
                />
                <Box>
                  <Button disabled={commentSubmitting} type="submit" variant="contained">
                    {commentSubmitting ? 'Posting...' : 'Post Comment'}
                  </Button>
                </Box>
              </Stack>
            </Box>
          )}

          {comments.length === 0 ? (
            <Typography color="text.secondary">No comments yet.</Typography>
          ) : (
            comments.map((comment) => (
              <Box
                key={comment.id}
                sx={{
                  border: '1px solid rgba(148, 163, 184, 0.22)',
                  borderRadius: 2,
                  p: 1.5,
                }}
              >
                <Stack spacing={0.5}>
                  <Typography sx={{ fontWeight: 600 }}>{comment.userName}</Typography>
                  <Typography>{comment.content}</Typography>
                  <Typography color="text.secondary" variant="caption">
                    {new Date(comment.createdAt).toLocaleString()}
                  </Typography>

                  {isAuthenticated && user?.userName === comment.userName && (
                    <Box>
                      <Button
                        color="error"
                        disabled={deletingCommentId === comment.id}
                        onClick={() => handleDeleteComment(comment.id)}
                        size="small"
                        variant="text"
                      >
                        {deletingCommentId === comment.id ? 'Deleting...' : 'Delete'}
                      </Button>
                    </Box>
                  )}
                </Stack>
              </Box>
            ))
          )}
        </Stack>
      </Paper>
    </Stack>
  )
}
