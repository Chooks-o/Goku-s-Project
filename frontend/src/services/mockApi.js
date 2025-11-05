// Temporary mock for profile pictures until backend is ready
export const mockProfilePictureService = {
  uploadProfilePicture: async (userId, file) => {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Create a local URL for the uploaded file
    const profilePictureUrl = URL.createObjectURL(file);

    // Store in localStorage for persistence
    const userPictures = JSON.parse(
      localStorage.getItem('userProfilePictures') || '{}'
    );
    userPictures[userId] = profilePictureUrl;
    localStorage.setItem('userProfilePictures', JSON.stringify(userPictures));

    return { profilePictureUrl };
  },

  deleteProfilePicture: async (userId) => {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const userPictures = JSON.parse(
      localStorage.getItem('userProfilePictures') || '{}'
    );
    delete userPictures[userId];
    localStorage.setItem('userProfilePictures', JSON.stringify(userPictures));

    return { success: true };
  },

  getProfilePictureUrl: (userId) => {
    const userPictures = JSON.parse(
      localStorage.getItem('userProfilePictures') || '{}'
    );
    return userPictures[userId] || null;
  },
};
