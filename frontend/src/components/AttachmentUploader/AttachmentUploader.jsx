import { Button, Stack, Typography, IconButton } from '@mui/material';
import { FiUploadCloud, FiTrash2 } from 'react-icons/fi';

function AttachmentUploader({ files = [], onChange }) {
  const handleFileChange = (event) => {
    const newFiles = Array.from(event.target.files || []);
    onChange([...files, ...newFiles]);
  };

  const handleRemoveFile = (indexToRemove) => {
    onChange(files.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <Stack spacing={1.5}>
      <Button component="label" variant="outlined" startIcon={<FiUploadCloud />} sx={{ alignSelf: 'flex-start' }}>
        Upload Attachments
        <input hidden type="file" multiple onChange={handleFileChange} />
      </Button>
      
      {files.map((file, idx) => (
        <Stack key={idx} direction="row" alignItems="center" spacing={1} sx={{ maxWidth: '100%' }}>
          <Typography variant="body2" color="text.secondary" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {file.name}
          </Typography>
          <IconButton size="small" onClick={() => handleRemoveFile(idx)} color="error">
            <FiTrash2 />
          </IconButton>
        </Stack>
      ))}
    </Stack>
  );
}

export default AttachmentUploader;
