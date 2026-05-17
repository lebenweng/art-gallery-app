import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import axios from 'axios'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { createImage } from '../services/imageService'

export function UploadPage() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [prompt, setPrompt] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setImageFile(event.target.files?.[0] ?? null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!imageFile) {
      setError('Please choose an image file.')
      return
    }

    setLoading(true)

    try {
      const response = await createImage({
        title: title.trim(),
        prompt: prompt.trim() || undefined,
        description: description.trim() || undefined,
        tags: tags.trim() || undefined,
        imageFile,
      })

      navigate(`/images/${response.id}`, { replace: true })
    } catch (submitError) {
      if (axios.isAxiosError<{ message?: string }>(submitError)) {
        setError(submitError.response?.data?.message ?? 'Upload failed. Please try again.')
      } else {
        setError('Upload failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Paper elevation={0} sx={{ borderRadius: 3, p: 4 }}>
      <Stack spacing={2.5}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Upload Image
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Title"
              onChange={(event) => setTitle(event.target.value)}
              required
              value={title}
            />
            <TextField
              fullWidth
              label="Prompt"
              multiline
              onChange={(event) => setPrompt(event.target.value)}
              value={prompt}
            />
            <TextField
              fullWidth
              label="Description"
              multiline
              onChange={(event) => setDescription(event.target.value)}
              value={description}
            />
            <TextField
              fullWidth
              label="Tags"
              onChange={(event) => setTags(event.target.value)}
              placeholder="robot, cyberpunk, city"
              value={tags}
            />

            <Stack spacing={1}>
              <Button component="label" variant="outlined">
                Choose image file
                <input accept="image/*" hidden onChange={handleFileChange} type="file" />
              </Button>
              <Typography color="text.secondary" variant="body2">
                {imageFile ? imageFile.name : 'No file selected'}
              </Typography>
            </Stack>

            <Button disabled={loading} type="submit" variant="contained">
              {loading ? 'Uploading...' : 'Upload image'}
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  )
}
