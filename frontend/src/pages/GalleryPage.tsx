import Clear from '@mui/icons-material/Clear'
import FavoriteBorder from '@mui/icons-material/FavoriteBorder'
import Search from '@mui/icons-material/Search'
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Pagination,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useState, type FormEvent } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { getImages, type GalleryImage } from '../services/imageService'

const PAGE_SIZE = 8
const GALLERY_CARD_IMAGE_HEIGHT = 260
const GALLERY_CARD_CONTENT_MIN_HEIGHT = 192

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
    <Stack spacing={3}>
      <Box>
        <Typography component="h2" variant="h4" sx={{ fontWeight: 700 }}>
          Gallery
        </Typography>
        <Typography color="text.secondary">
          Browse AI-generated images from the public collection.
        </Typography>
      </Box>

      <Box component="form" onSubmit={handleSearchSubmit}>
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
                  <Search />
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
      </Box>

      {error && <Alert severity="error">{error}</Alert>}

      {loading ? (
        <Stack sx={{ alignItems: 'center', py: 8 }}>
          <CircularProgress />
        </Stack>
      ) : (
        <>
          <Typography color="text.secondary" variant="body2">
            {totalCount} image{totalCount === 1 ? '' : 's'} found
          </Typography>

          {images.length === 0 ? (
            <Alert severity="info">No images found for this query.</Alert>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  md: 'repeat(3, minmax(0, 1fr))',
                },
              }}
            >
              {images.map((image) => (
                <Box key={image.id} sx={{ height: '100%' }}>
                  <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%' }}>
                    <CardActionArea
                      component={RouterLink}
                      to={`/images/${image.id}`}
                      sx={{ alignItems: 'stretch', display: 'flex', flexDirection: 'column', height: '100%' }}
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

                        <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, gap: 1.5 }}>
                          <Box
                            sx={{
                              alignContent: 'flex-start',
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 0.8,
                              minHeight: 56,
                            }}
                          >
                            {(image.tags ?? '')
                              .split(',')
                              .map((tag) => tag.trim())
                              .filter(Boolean)
                              .slice(0, 3)
                              .map((tag) => (
                                <Chip key={`${image.id}-${tag}`} label={tag} size="small" />
                              ))}
                          </Box>

                          <Typography color="text.secondary" noWrap variant="body2">
                            By {image.uploaderName}
                          </Typography>
                        </Box>

                        <Box sx={{ color: 'text.secondary', display: 'flex', gap: 2, mt: 'auto' }}>
                          <Box sx={{ alignItems: 'center', display: 'flex', gap: 0.5 }}>
                            <FavoriteBorder fontSize="small" />
                            <Typography variant="body2">{image.likeCount}</Typography>
                          </Box>
                          <Box sx={{ alignItems: 'center', display: 'flex', gap: 0.5 }}>
                            <Typography variant="body2">Comments:</Typography>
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
