import React, { createContext, useContext, useState, useEffect } from 'react';
import { message } from 'antd';
import axios from 'axios';
import { useAuth } from './AuthContext';

const SpaceContext = createContext();

export const useSpace = () => {
  const context = useContext(SpaceContext);
  if (!context) {
    throw new Error('useSpace must be used within SpaceProvider');
  }
  return context;
};

// Get base URL for space endpoints - auth server on port 8082
const getSpaceBaseURL = () => {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env.VITE_AUTH_BASE_URL || 'http://localhost:8082/api/v1';
  }
  if (typeof process !== 'undefined' && process.env) {
    return process.env.REACT_APP_AUTH_BASE_URL || 'http://localhost:8082/api/v1';
  }
  return 'http://localhost:8082/api/v1';
};

const SPACE_BASE_URL = getSpaceBaseURL();

export const SpaceProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [spaces, setSpaces] = useState([]);
  const [currentSpace, setCurrentSpace] = useState(null);
  const [loading, setLoading] = useState(false);

  // Helper to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('accessToken');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  };

  // Fetch member count for a specific space
  const fetchMemberCount = async (spaceId) => {
    try {
      const response = await axios.get(
        `${SPACE_BASE_URL}/workspaces/${spaceId}/members`,
        { headers: getAuthHeaders() }
      );
      return response.data.memberCount || response.data.members?.length || 0;
    } catch (error) {
      console.error(`Error fetching member count for space ${spaceId}:`, error);
      return 0;
    }
  };

  // Fetch all spaces user has access to
  const fetchSpaces = async () => {
    if (!isAuthenticated) {
      setSpaces([]);
      setCurrentSpace(null);
      return;
    }

    try {
      setLoading(true);
      console.log('Fetching spaces from:', `${SPACE_BASE_URL}/workspaces`);
      
      const response = await axios.get(`${SPACE_BASE_URL}/workspaces`, {
        headers: getAuthHeaders(),
      });
      
      console.log('Spaces loaded:', response.data);
      
      // Fetch member count for shared workspaces
      const spacesWithMembers = await Promise.all(
        response.data.map(async (space) => {
          if (space.type === 'SHARED') {
            const memberCount = await fetchMemberCount(space.id);
            return { ...space, memberCount };
          }
          return space;
        })
      );
      
      setSpaces(spacesWithMembers);
      
      // Set default space (first personal space or first available)
      if (spacesWithMembers.length > 0) {
        const personalSpace = spacesWithMembers.find(s => s.type === 'PERSONAL');
        const defaultSpace = personalSpace || spacesWithMembers[0];
        setCurrentSpace(defaultSpace);
        console.log('Default space set to:', defaultSpace.name);
      } else {
        setCurrentSpace(null);
      }
    } catch (error) {
      console.error('Error fetching spaces:', error);
      // Only show error if we had spaces before (not on first load)
      if (spaces.length > 0) {
        message.error('Failed to fetch spaces');
      }
      // If 401/403, user might need to re-login
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('Authentication error - user may need to re-login');
      }
    } finally {
      setLoading(false);
    }
  };

  // Load spaces when user logs in or authentication state changes
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('User authenticated, loading spaces...');
      fetchSpaces();
    } else {
      console.log('User not authenticated, clearing spaces');
      setSpaces([]);
      setCurrentSpace(null);
      setLoading(false);
    }
  }, [isAuthenticated, user?.id]); // Use user.id to avoid unnecessary refetches

  const switchSpace = async (spaceId) => {
    const space = spaces.find(s => s.id === spaceId);
    if (space) {
      // If it's a shared workspace, fetch fresh member count
      if (space.type === 'SHARED') {
        const memberCount = await fetchMemberCount(spaceId);
        const updatedSpace = { ...space, memberCount };
        setCurrentSpace(updatedSpace);
        
        // Update the space in the spaces array
        setSpaces(prev => prev.map(s => s.id === spaceId ? updatedSpace : s));
        
        console.log('Switched to space:', updatedSpace.name, 'with', memberCount, 'members');
      } else {
        setCurrentSpace(space);
        console.log('Switched to space:', space.name);
      }
      message.success(`Switched to ${space.name}`);
    }
  };

  const createSpace = async (spaceData) => {
    try {
      console.log('Creating space:', spaceData);
      const response = await axios.post(
        `${SPACE_BASE_URL}/workspaces`,
        spaceData,
        { headers: getAuthHeaders() }
      );
      
      // If it's a shared workspace, fetch member count
      let newSpace = response.data;
      if (newSpace.type === 'SHARED') {
        const memberCount = await fetchMemberCount(newSpace.id);
        newSpace = { ...newSpace, memberCount };
      }
      
      setSpaces([...spaces, newSpace]);
      message.success('Space created successfully');
      console.log('Space created:', newSpace);
      return newSpace;
    } catch (error) {
      console.error('Error creating space:', error);
      message.error(error.response?.data?.message || 'Failed to create space');
      throw error;
    }
  };

  const updateSpace = async (spaceId, updates) => {
    try {
      console.log('Updating space:', spaceId, updates);
      const response = await axios.put(
        `${SPACE_BASE_URL}/workspaces/${spaceId}`,
        updates,
        { headers: getAuthHeaders() }
      );
      
      // Fetch fresh member count if it's a shared workspace
      let updatedSpace = response.data;
      if (updatedSpace.type === 'SHARED') {
        const memberCount = await fetchMemberCount(spaceId);
        updatedSpace = { ...updatedSpace, memberCount };
      }
      
      setSpaces(spaces.map(s => s.id === spaceId ? updatedSpace : s));
      if (currentSpace?.id === spaceId) {
        setCurrentSpace(updatedSpace);
      }
      message.success('Space updated successfully');
      console.log('Space updated:', updatedSpace);
      return updatedSpace;
    } catch (error) {
      console.error('Error updating space:', error);
      message.error(error.response?.data?.message || 'Failed to update space');
      throw error;
    }
  };

  const deleteSpace = async (spaceId) => {
    try {
      console.log('Deleting space:', spaceId);
      await axios.delete(
        `${SPACE_BASE_URL}/workspaces/${spaceId}`,
        { headers: getAuthHeaders() }
      );
      
      const remainingSpaces = spaces.filter(s => s.id !== spaceId);
      setSpaces(remainingSpaces);
      
      if (currentSpace?.id === spaceId) {
        setCurrentSpace(remainingSpaces.length > 0 ? remainingSpaces[0] : null);
      }
      message.success('Space deleted successfully');
      console.log('Space deleted');
    } catch (error) {
      console.error('Error deleting space:', error);
      message.error(error.response?.data?.message || 'Failed to delete space');
      throw error;
    }
  };

  const inviteMember = async (spaceId, memberData) => {
    try {
      console.log('Inviting member to space:', spaceId, memberData);
      await axios.post(
        `${SPACE_BASE_URL}/workspaces/${spaceId}/invite`,
        memberData,
        { headers: getAuthHeaders() }
      );
      
      message.success('Member invited successfully');
      await fetchSpaces(); // Refresh to get updated member list and count
    } catch (error) {
      console.error('Error inviting member:', error);
      message.error(error.response?.data?.message || 'Failed to invite member');
      throw error;
    }
  };

  const removeMember = async (spaceId, userId) => {
    try {
      console.log('Removing member from space:', spaceId, userId);
      await axios.delete(
        `${SPACE_BASE_URL}/workspaces/${spaceId}/members/${userId}`,
        { headers: getAuthHeaders() }
      );
      
      message.success('Member removed successfully');
      
      // Update member count immediately for current space
      if (currentSpace?.id === spaceId) {
        const memberCount = await fetchMemberCount(spaceId);
        const updatedSpace = { ...currentSpace, memberCount };
        setCurrentSpace(updatedSpace);
        setSpaces(prev => prev.map(s => s.id === spaceId ? updatedSpace : s));
      } else {
        await fetchSpaces();
      }
    } catch (error) {
      console.error('Error removing member:', error);
      message.error(error.response?.data?.message || 'Failed to remove member');
      throw error;
    }
  };

  const hasPermission = (permission) => {
    if (!currentSpace) return false;
    
    // Personal spaces have full permissions
    if (currentSpace.type === 'PERSONAL') return true;
    
    // Check permissions for shared spaces based on role
    const role = currentSpace.role;
    
    switch (role) {
      case 'OWNER':
        return true; // Owners can do everything
      case 'ADMIN':
        // Admins can do everything except delete the space itself
        return permission !== 'DELETE_SPACE';
      case 'EDITOR':
        return ['CREATE', 'UPDATE', 'READ'].includes(permission);
      case 'VIEWER':
        return permission === 'READ';
      default:
        return false;
    }
  };

  return (
    <SpaceContext.Provider
      value={{
        spaces,
        currentSpace,
        loading,
        switchSpace,
        createSpace,
        updateSpace,
        deleteSpace,
        inviteMember,
        removeMember,
        hasPermission,
        refreshSpaces: fetchSpaces,
        fetchMemberCount, // Export this in case you need it elsewhere
      }}
    >
      {children}
    </SpaceContext.Provider>
  );
};