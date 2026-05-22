import Clear from '@mui/icons-material/Clear'
import EventOutlined from '@mui/icons-material/EventOutlined'
import FavoriteBorder from '@mui/icons-material/FavoriteBorder'
import ModeCommentOutlined from '@mui/icons-material/ModeCommentOutlined'
import Search from '@mui/icons-material/Search'
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Pagination,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { getImages, type GalleryImage } from '../services/imageService'

const PAGE_SIZE = 8
const GALLERY_CARD_IMAGE_HEIGHT = 310
const GALLERY_CARD_CONTENT_MIN_HEIGHT = 218

type GalleryLocationState = {
  resetGalleryAt?: number
}

export function GalleryPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [images, setImages] = useState<GalleryImage[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const resetGallery = () => {
    setSearchInput('')
    setPage(1)
    setQuery('')
  }

  useEffect(() => {
    const resetGalleryAt = (location.state as GalleryLocationState | null)?.resetGalleryAt

    if (typeof resetGalleryAt !== 'number') {
      return
    }

    resetGallery()
    navigate('/', { replace: true, state: null })
  }, [location.state, navigate])

  useEffect(() => {
    let isCancelled = false

    async function loadImages() {
      setLoading(true)
      setError(null)

      try {
        const response = await getImages({
          page,
          pageSize: PAGE_SIZE,
          q: query || undefined,
        })

        if (!isCancelled) {
          setImages(response.items)
          setTotalPages(response.totalPages)
          setTotalCount(response.totalCount)
        }
      } catch {
        if (!isCancelled) {
          setError('Failed to load gallery images.')
        }
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }

    void loadImages()

    return () => {
      isCancelled = true
    }
  }, [page, query])

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPage(1)
    setQuery(searchInput.trim())
  }

  const handleClearSearch = () => {
    resetGallery()
  }

  return (
    <Stack spacing={3.5}>
      <Box>
        <Typography component="h2" variant="h4" sx={{ fontWeight: 700 }}>
          Gallery Dashboard
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 700 }}>
          Browse AI-generated images from the public collection.
        </Typography>
      </Box>

      <Paper component="form" onSubmit={handleSearchSubmit} sx={{ borderRadius: 3, p: { xs: 2, sm: 2.5 } }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
          <TextField
            fullWidth
            label="Search by keyword"
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Try: robot, fantasy, neon"
            value={searchInput}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search color="action" />
                  </InputAdornment>
                ),
                endAdornment: searchInput ? (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="clear search"
                      edge="end"
                      onClick={handleClearSearch}
                      size="small"
                      type="button"
                    >
                      <Clear fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : undefined,
              },
            }}
          />

          <Stack direction="row" spacing={1}>
            <Button sx={{ px: 2.75 }} type="submit" variant="contained">
              Search
            </Button>
            <Button
              disabled={!searchInput && !query}
              onClick={handleClearSearch}
              sx={{ px: 2.75 }}
              type="button"
              variant="outlined"
            >
              Reset
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Stack sx={{ alignItems: 'center', py: 8 }}>
          <CircularProgress />
        </Stack>
      ) : (
        <>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
          >
            <Typography color="text.secondary" variant="body2">
              {totalCount} image{totalCount === 1 ? '' : 's'} found
            </Typography>
            {query && <Chip color="primary" label={`Query: ${query}`} size="small" variant="outlined" />}
          </Stack>

          {images.length === 0 ? (
            <Alert severity="info">No images found for this query.</Alert>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gap: 2.5,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  lg: 'repeat(3, minmax(0, 1fr))',
                },
              }}
            >
              {images.map((image) => (
                <Box key={image.id} sx={{ height: '100%' }}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                      overflow: 'hidden',
                      width: '100%',
                    }}
                  >
                    <CardActionArea
                      component={RouterLink}
                      to={`/images/${image.id}`}
                      sx={{
                        alignItems: 'stretch',
                        display: 'flex',
                        flexDirection: 'column',
                        height: '100%',
                        transition: 'transform 180ms ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                        },
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={image.imageUrl}
                        sx={{ height: GALLERY_CARD_IMAGE_HEIGHT, objectFit: 'cover', width: '100%' }}
                      />
                      <CardContent
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          flexGrow: 1,
                          gap: 1.5,
                          minHeight: GALLERY_CARD_CONTENT_MIN_HEIGHT,
                          width: '100%',
                        }}
                      >
                        <Typography
                          variant="h6"
                          sx={{
                            display: '-webkit-box',
                            lineHeight: 1.35,
                            minHeight: '2.7em',
                            overflow: 'hidden',
                            WebkitBoxOrient: 'vertical',
                            WebkitLineClamp: 2,
                          }}
                        >
                          {image.title}
                        </Typography>

                        <Typography
                          color="text.secondary"
                          sx={{
                            display: '-webkit-box',
                            lineHeight: 1.45,
                            minHeight: '2.9em',
                            overflow: 'hidden',
                            WebkitBoxOrient: 'vertical',
                            WebkitLineClamp: 2,
                          }}
                          variant="body2"
                        >
                          {image.description ?? 'No description provided.'}
                        </Typography>

                        <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, gap: 1.5 }}>
                          <Box
                            sx={{
                              alignContent: 'flex-start',
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 0.8,
                              minHeight: 52,
                            }}
                          >
                            {(image.tags ?? '')
                              .split(',')
                              .map((tag) => tag.trim())
                              .filter(Boolean)
                              .slice(0, 3)
                              .map((tag) => (
                                <Chip
                                  key={`${image.id}-${tag}`}
                                  label={tag}
                                  size="small"
                                  variant="outlined"
                                />
                              ))}
                          </Box>

                          <Stack
                            direction="row"
                            spacing={1.2}
                            sx={{ alignItems: 'center', justifyContent: 'space-between' }}
                          >
                            <Typography color="text.secondary" noWrap variant="body2">
                              By {image.uploaderName}
                            </Typography>
                            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                              <EventOutlined sx={{ color: 'text.secondary', fontSize: 15 }} />
                              <Typography color="text.secondary" variant="caption">
                                {new Date(image.createdAt).toLocaleDateString()}
                              </Typography>
                            </Stack>
                          </Stack>
                        </Box>

                        <Box sx={{ color: 'text.secondary', display: 'flex', gap: 2.4, mt: 'auto' }}>
                          <Box sx={{ alignItems: 'center', display: 'flex', gap: 0.5 }}>
                            <FavoriteBorder fontSize="small" />
                            <Typography variant="body2">{image.likeCount}</Typography>
                          </Box>
                          <Box sx={{ alignItems: 'center', display: 'flex', gap: 0.5 }}>
                            <ModeCommentOutlined fontSize="small" />
                            <Typography variant="body2">{image.commentCount}</Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Box>
              ))}
            </Box>
          )}

          {totalPages > 1 && (
            <Stack sx={{ alignItems: 'center', pt: 1 }}>
              <Pagination
                color="primary"
                count={totalPages}
                onChange={(_, value) => setPage(value)}
                page={page}
              />
            </Stack>
          )}
        </>
      )}
    </Stack>
  )
}
