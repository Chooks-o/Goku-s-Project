import React, { useRef, useState } from 'react';
import {
  Avatar,
  Box,
  IconButton,
  Tooltip,
  CircularProgress,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  useTheme,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  PhotoCamera as CameraIcon,
} from '@mui/icons-material';
import { useProfilePicture } from '../hooks/useProfilePicture';

const ProfilePicture = ({
  userId,
  userName,
  size = 64,
  editable = false,
  isCurrentUser = false,
  onPictureChange,
  ...props
}) => {
  const theme = useTheme();
  const fileInputRef = useRef(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const { profilePicture, loading, uploadPicture, deletePicture } =
    useProfilePicture(userId, isCurrentUser);

  const handleAvatarClick = (event) => {
    if (editable) {
      setMenuAnchor(event.currentTarget);
    }
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
    handleMenuClose();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    const validTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
    ];
    if (!validTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, GIF, WebP)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Please select an image smaller than 5MB');
      return;
    }

    try {
      await uploadPicture(file);
      onPictureChange?.();
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      alert(
        error.response?.data?.message || 'Failed to upload profile picture'
      );
    }

    // Reset file input
    event.target.value = '';
  };

  const handleDeletePicture = async () => {
    if (
      window.confirm('Are you sure you want to remove your profile picture?')
    ) {
      try {
        await deletePicture();
        onPictureChange?.();
      } catch (error) {
        console.error('Error deleting profile picture:', error);
        alert(
          error.response?.data?.message || 'Failed to delete profile picture'
        );
      }
    }
    handleMenuClose();
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const avatarSizes = {
    small: 32,
    medium: 64,
    large: 100,
    xlarge: 120,
  };

  const avatarSize = typeof size === 'string' ? avatarSizes[size] || 64 : size;

  return (
    <Box sx={{ position: 'relative', display: 'inline-block' }}>
      <Tooltip title={editable ? 'Click to change photo' : ''}>
        <IconButton
          onClick={handleAvatarClick}
          disabled={!editable || loading}
          sx={{
            p: 0,
            borderRadius: '50%',
            '&:hover': editable
              ? {
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    borderRadius: '50%',
                  },
                }
              : {},
          }}
        >
          <Avatar
            src={profilePicture || undefined}
            sx={{
              width: avatarSize,
              height: avatarSize,
              fontSize: avatarSize * 0.4,
              fontWeight: 600,
              backgroundColor: profilePicture
                ? 'transparent'
                : theme.palette.primary.main,
              border: `2px solid ${theme.palette.background.paper}`,
              boxShadow: theme.shadows[3],
            }}
            {...props}
          >
            {getInitials(userName)}
          </Avatar>

          {loading && (
            <CircularProgress
              size={avatarSize * 0.3}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                marginTop: `-${avatarSize * 0.15}px`,
                marginLeft: `-${avatarSize * 0.15}px`,
                color: 'white',
              }}
            />
          )}

          {editable && !loading && (
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                backgroundColor: theme.palette.primary.main,
                borderRadius: '50%',
                width: avatarSize * 0.3,
                height: avatarSize * 0.3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `2px solid ${theme.palette.background.paper}`,
              }}
            >
              <CameraIcon
                sx={{
                  fontSize: avatarSize * 0.15,
                  color: 'white',
                }}
              />
            </Box>
          )}
        </IconButton>
      </Tooltip>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
        style={{ display: 'none' }}
      />

      {/* Edit Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            mt: 1,
            borderRadius: 2,
            minWidth: 180,
            boxShadow: theme.shadows[8],
          },
        }}
      >
        <MenuItem onClick={handleFileSelect}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Upload Photo</ListItemText>
        </MenuItem>

        {profilePicture && (
          <MenuItem onClick={handleDeletePicture}>
            <ListItemIcon>
              <DeleteIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Remove Photo</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </Box>
  );
};

export default ProfilePicture;
