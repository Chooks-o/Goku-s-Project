import { useState, useEffect } from 'react';
import { userService, authService } from '../services/api';

export const useProfilePicture = (userId, isCurrentUser = false) => {
  const [profilePicture, setProfilePicture] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load profile picture
  useEffect(() => {
    if (userId) {
      loadProfilePicture();
    }
  }, [userId]);

  const loadProfilePicture = async () => {
    try {
      setLoading(true);
      // Use the service to get profile picture URL
      const pictureUrl = userService.getProfilePictureUrl(userId);

      // In a real implementation, you might want to verify the image exists
      // For now, we'll set the URL and let the image component handle 404s
      setProfilePicture(pictureUrl);
    } catch (err) {
      console.error('Error loading profile picture:', err);
      setProfilePicture(null);
    } finally {
      setLoading(false);
    }
  };

  const uploadPicture = async (file) => {
    try {
      setLoading(true);
      setError(null);

      let result;
      if (isCurrentUser) {
        result = await authService.uploadMyProfilePicture(file);
      } else {
        result = await userService.uploadProfilePicture(userId, file);
      }

      // Update profile picture URL with cache busting
      const newPictureUrl = userService.getProfilePictureUrl(userId);
      setProfilePicture(newPictureUrl);

      return result;
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || 'Failed to upload profile picture';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deletePicture = async () => {
    try {
      setLoading(true);
      setError(null);

      if (isCurrentUser) {
        await authService.deleteMyProfilePicture();
      } else {
        await userService.deleteProfilePicture(userId);
      }

      setProfilePicture(null);
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || 'Failed to delete profile picture';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    profilePicture,
    loading,
    error,
    uploadPicture,
    deletePicture,
    refresh: loadProfilePicture,
  };
};
