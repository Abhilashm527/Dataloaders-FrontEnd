import React, { useState, useEffect } from 'react';
import { Layout, Modal, message, Input, Form, Empty, Spin, Button, Typography } from 'antd';
import {
  InboxOutlined,
  PlusOutlined,
  AppstoreOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons';
import Sidebar from '../Sidebar';
import AppHeader from '../AppHeader';
import ApplicationPanel from '../Application/ApplicationPanel';
import ComponentPanel from '../Application/ComponentPanel';
import ContentPanel from '../Application/ContentPanel';
import { useSpace } from '../context/SpaceContext'
import PipelineService from '../../services/PipelineService';
import ResourceService from '../../services/ResourceService';
import MappingService from '../../services/MappingService';
// Inline resource form replaces previous modal approach
import ResourceCreationForm from './Resources/ResourceCreationForm';
import ResourceView from './Resources/ResourceView';
import MappingEditor from './Mappings/MappingEditor';


const { Content } = Layout;
const { Text } = Typography;

// Welcome Screen Component
const WelcomeScreen = () => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    background: '#fafafa',
    padding: 40
  }}>
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={
        <div style={{ maxWidth: 400, margin: '0 auto' }}>
          <Text strong style={{ fontSize: 18, display: 'block', marginBottom: 8 }}>
            Welcome to Pipeline Builder
          </Text>
          <Text type="secondary" style={{ fontSize: 14, display: 'block', marginBottom: 16 }}>
            Create and manage your data pipelines with ease
          </Text>
          <div style={{ textAlign: 'left', marginTop: 16 }}>
            <Text strong style={{ display: 'block', marginBottom: 12, fontSize: 13 }}>
              Getting Started:
            </Text>
            {[
              'Click the + button to create your first Application',
              'Add Resources (databases, APIs, files)',
              'Configure Dataflows to process your data',
              'Set up Mappings to transform data'
            ].map((step, index) => (
              <div key={index} style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 13 }}>
                  <span style={{ color: '#1677ff', fontWeight: 'bold' }}>
                    {index + 1}.
                  </span>{' '}
                  {step}
                </Text>
              </div>
            ))}
          </div>
        </div>
      }
    />
  </div>
);

export default function PipelinesPage() {
  const { currentSpace, hasPermission, loading: spaceLoading } = useSpace();

  // Applications state
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [applicationsLoading, setApplicationsLoading] = useState(false);

  // All children components (resources, dataflows, mappings combined)
  const [allChildren, setAllChildren] = useState([]);
  const [childrenLoading, setChildrenLoading] = useState(false);

  // Selected component
  const [selectedComponent, setSelectedComponent] = useState(null);

  // Content state
  const [contentData, setContentData] = useState([]);
  const [contentLoading, setContentLoading] = useState(false);

  // Modals
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [appName, setAppName] = useState('');
  const [appDescription, setAppDescription] = useState('');

  // Left sidebar resize state
  const [leftSidebarWidth, setLeftSidebarWidth] = useState(300);
  const [isResizingLeft, setIsResizingLeft] = useState(false);
  const [previousWidth, setPreviousWidth] = useState(300);

  // Resources state
  const [resources, setResources] = useState([]);
  const [loadingSection, setLoadingSection] = useState(null);

  const [editingResource, setEditingResource] = useState(null);
  // State for inline creation/edit mode
  const [isCreatingResource, setIsCreatingResource] = useState(false);
  const [isEditingResource, setIsEditingResource] = useState(false);
  const [resourceConfigs, setResourceConfigs] = useState({});
  const [resourceTypeIds, setResourceTypeIds] = useState({});

  // Mappings state
  const [editingMapping, setEditingMapping] = useState(null);
  const [isCreatingMapping, setIsCreatingMapping] = useState(false);
  const [isEditingMapping, setIsEditingMapping] = useState(false);

  // Load applications when space changes
  useEffect(() => {
    if (currentSpace?.id) {
      loadApplications();
      loadResourceTypes();
    } else {
      setApplications([]);
      setSelectedApplication(null);
      setAllChildren([]);
      setSelectedComponent(null);
    }
  }, [currentSpace?.id]);

  const loadResourceTypes = async () => {
    try {
      const types = await ResourceService.getResourceTypes();
      console.log('Raw resource types from backend:', types);

      const configs = {};
      const typeIds = {};

      types
        .filter(type => type.isActive)
        .forEach(type => {
          const typeName = type.typeName || type.name;
          if (typeName) {
            // Initialize with empty fields, will fetch on demand
            configs[typeName] = { fields: [] };
            typeIds[typeName] = type.id;
          }
        });

      console.log('Initialized resource configs:', configs);
      setResourceConfigs(configs);
      setResourceTypeIds(typeIds);
    } catch (error) {
      console.error('Error loading resource types:', error);
      message.error('Failed to load resource types');
    }
  };

  const handleResourceTypeChange = async (typeName) => {
    const typeId = resourceTypeIds[typeName];
    if (!typeId) return;

    try {
      const typeDetails = await ResourceService.getResourceTypeById(typeId);
      if (typeDetails && (typeDetails.configFields || typeDetails.fields)) {
        const fields = typeDetails.configFields || typeDetails.fields || [];

        setResourceConfigs(prev => ({
          ...prev,
          [typeName]: {
            fields: fields.sort((a, b) => (a.order || 0) - (b.order || 0)).map(field => ({
              name: field.name,
              label: field.label,
              required: field.required,
              type: field.type === 'password' ? 'password' : 'text',
              placeholder: field.placeholder,
              helpText: field.helpText,
              defaultValue: field.defaultValue
            }))
          }
        }));
      }
    } catch (error) {
      console.error('Error fetching resource type details:', error);
      message.error('Failed to load configuration fields');
    }
  };

  // ... (other code)

  const handleResourceAdd = () => {
    console.log('handleResourceAdd called');

    // Clear any editing state
    setEditingResource(null);
    setIsEditingResource(false);

    // Always load resource types when clicking add
    message.loading('Loading resource types...', 1);
    loadResourceTypes().then(() => {
      setIsCreatingResource(true);
      setSelectedComponent(null); // Deselect any component
    });
  };

  // Load content when component is selected
  useEffect(() => {
    if (selectedComponent?.id) {
      loadContentData(selectedComponent.id);
    } else {
      setContentData([]);
    }
  }, [selectedComponent?.id, selectedComponent?.itemType]);

  // Handle left sidebar resize
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizingLeft) return;

      const newWidth = e.clientX - 50; // Account for main sidebar width
      // Set min width 50px (collapsed), max 300px
      if (newWidth >= 50 && newWidth <= 300) {
        setLeftSidebarWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizingLeft(false);
    };

    if (isResizingLeft) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizingLeft]);

  // Manage create button active state
  useEffect(() => {
    const button = document.querySelector('.create-app-button');
    if (button) {
      if (isAppModalOpen) {
        button.classList.add('active');
        button.style.borderColor = '#1677ff';
        button.style.background = '#fff';
      } else {
        button.classList.remove('active');
        button.style.borderColor = '#d9d9d9';
        button.style.background = '#fff';
      }
    }
  }, [isAppModalOpen]);

  // Toggle left sidebar collapse/expand
  const toggleLeftSidebar = () => {
    if (leftSidebarWidth <= 80) {
      // Expand to previous width or default
      setLeftSidebarWidth(previousWidth || 300);
    } else {
      // Collapse to 50px
      setPreviousWidth(leftSidebarWidth);
      setLeftSidebarWidth(50);
    }
  };

  const loadApplications = async () => {
    if (!currentSpace?.id) return;

    try {
      setApplicationsLoading(true);
      const data = await PipelineService.getAllApplications();

      // Map the data without loading counts initially
      const applicationsWithDefaults = data.map((app) => ({
        ...app,
        status: app.active ? 'active' : 'inactive',
        description: app.description || '',
        updatedAt: new Date(app.createdAt * 1000).toISOString(), // Convert Unix timestamp to ISO
        resourceCount: 0, // Will be loaded when clicking on the app
        dataflowCount: 0,
        mappingCount: 0
      }));

      setApplications(applicationsWithDefaults);
      // Don't auto-select first application - let user choose
    } catch (error) {
      console.log('No applications found or error loading:', error.message);
      setApplications([]);
    } finally {
      setApplicationsLoading(false);
    }
  };

  const loadApplicationChildren = async (applicationId) => {
    try {
      setChildrenLoading(true);

      // Get the full application with children
      const appWithChildren = await PipelineService.getItemWithChildren(applicationId);

      // Extract and map children
      const children = (appWithChildren.children || []).map(item => ({
        ...item,
        status: item.active ? 'active' : 'inactive',
        description: item.description || item.type,
        updatedAt: new Date(item.createdAt * 1000).toISOString()
      }));

      setAllChildren(children);

      // Count children by type and update application
      const resourceCount = children.filter(c => c.itemType === 'RESOURCES').length;
      const dataflowCount = children.filter(c => c.itemType === 'DATAFLOWS').length;
      const mappingCount = children.filter(c => c.itemType === 'MAPPINGS').length;

      setApplications(prev => prev.map(a =>
        a.id === applicationId
          ? { ...a, resourceCount, dataflowCount, mappingCount }
          : a
      ));

      setSelectedApplication(prev =>
        prev?.id === applicationId
          ? { ...prev, resourceCount, dataflowCount, mappingCount }
          : prev
      );

    } catch (error) {
      console.log('Error loading children:', error.message);
      setAllChildren([]);
    } finally {
      setChildrenLoading(false);
    }
  };

  const loadResources = async (resourceSectionId) => {
    try {
      console.log('Loading resources for section ID:', resourceSectionId);
      setLoadingSection('RESOURCES');
      const resourcesData = await ResourceService.getResources(resourceSectionId);
      console.log('Fetched resources data:', resourcesData);

      // Map resources to the format expected by ComponentPanel
      const mappedResources = resourcesData.map(resource => ({
        id: resource.id,
        name: resource.resourceName,
        type: resource.resourceType,
        itemType: 'RESOURCES',
        description: resource.description,
        status: resource.status,
        configuration: resource.configuration,
        createdAt: resource.createdAt,
        updatedAt: resource.updatedAt,
        deletable: true
      }));

      console.log('Mapped resources:', mappedResources);
      setResources(mappedResources);

      // Update allChildren to include resources in the RESOURCES section
      setAllChildren(prev => {
        console.log('Previous allChildren:', prev);
        console.log('Looking for section with ID:', resourceSectionId);
        const updated = prev.map(child => {
          if (child.id === resourceSectionId && child.itemType === 'RESOURCES') {
            console.log('Found RESOURCES section, updating with children:', mappedResources);
            return {
              ...child,
              children: mappedResources
            };
          }
          return child;
        });
        console.log('Updated allChildren:', updated);
        return updated;
      });

    } catch (error) {
      console.error('Error loading resources:', error);
      message.error('Failed to load resources');
    } finally {
      setLoadingSection(null);
    }
  };

  const loadMappings = async (mappingSectionId) => {
    try {
      console.log('Loading mappings for section ID:', mappingSectionId);
      setLoadingSection('MAPPINGS');
      const mappingsData = await MappingService.getMappingsByItemId(mappingSectionId);
      console.log('Fetched mappings data:', mappingsData);

      // Map mappings to the format expected by ComponentPanel
      const mappedMappings = mappingsData.map(mapping => ({
        id: mapping.id,
        name: mapping.mappingName,
        itemType: 'MAPPINGS',
        isActive: mapping.isActive,
        mappings: mapping.mappings,
        createdAt: mapping.createdAt,
        updatedAt: mapping.updatedAt,
        deletable: true
      }));

      console.log('Mapped mappings:', mappedMappings);

      // Update allChildren to include mappings in the MAPPINGS section
      setAllChildren(prev => {
        console.log('Previous allChildren:', prev);
        console.log('Looking for MAPPINGS section with ID:', mappingSectionId);
        const updated = prev.map(child => {
          if (child.id === mappingSectionId && child.itemType === 'MAPPINGS') {
            console.log('Found MAPPINGS section, updating with children:', mappedMappings);
            return {
              ...child,
              children: mappedMappings
            };
          }
          return child;
        });
        console.log('Updated allChildren:', updated);
        return updated;
      });

    } catch (error) {
      console.error('Error loading mappings:', error);
      message.error('Failed to load mappings');
    } finally {
      setLoadingSection(null);
    }
  };


  const handleSectionExpand = async (applicationId, itemType) => {
    console.log('Section expanded:', applicationId, itemType);

    if (itemType === 'RESOURCES') {
      // Find the RESOURCES section ID from allChildren
      const resourcesSection = allChildren.find(child =>
        child.itemType === 'RESOURCES'
      );

      if (resourcesSection?.id) {
        await loadResources(resourcesSection.id);
      } else {
        console.error('RESOURCES section not found in allChildren');
      }
    } else if (itemType === 'MAPPINGS') {
      // Find the MAPPINGS section ID from allChildren
      const mappingsSection = allChildren.find(child =>
        child.itemType === 'MAPPINGS'
      );

      if (mappingsSection?.id) {
        await loadMappings(mappingsSection.id);
      } else {
        console.error('MAPPINGS section not found in allChildren');
      }
    }
  };

  const loadContentData = async (componentId) => {
    try {
      setContentLoading(true);
      const data = await PipelineService.getComponentHistory(componentId);
      setContentData(data);
    } catch (error) {
      console.log('No content data found:', error.message);
      setContentData([]);
    } finally {
      setContentLoading(false);
    }
  };

  const handleSelectApplication = (app) => {
    console.log('Switching to application:', app.name, app.id);
    console.log('Previous application:', selectedApplication?.name, selectedApplication?.id);

    if (app.id !== selectedApplication?.id) {
      console.log('Application changed - clearing all state');

      // Clear all state first
      setSelectedApplication(null); // Clear first to trigger re-render
      setAllChildren([]);
      setResources([]);
      setSelectedComponent(null);
      setContentData([]);

      // Clear any active forms
      setIsCreatingResource(false);
      setIsEditingResource(false);
      setEditingResource(null);

      // Clear mapping state
      setIsCreatingMapping(false);
      setIsEditingMapping(false);
      setEditingMapping(null);

      // Small delay to ensure state is cleared before setting new app
      setTimeout(() => {
        console.log('Setting new application:', app.name);
        setSelectedApplication(app);
        // Load all children for this application in ONE API call
        loadApplicationChildren(app.id);
      }, 0);
    }
  };

  const handleSelectComponent = async (item) => {
    console.log('Selected component:', item);

    // Clear any active creation/edit forms
    setIsCreatingResource(false);
    setIsEditingResource(false);
    setEditingResource(null);

    if (item.itemType === 'RESOURCES') {
      try {
        setContentLoading(true); // Using contentLoading for general loading indicator
        // Fetch full resource details
        const resourceDetails = await ResourceService.getResourceById(item.id);
        console.log('Fetched resource details:', resourceDetails);

        setSelectedComponent({
          ...resourceDetails,
          itemType: 'RESOURCES',
          type: resourceDetails.resourceType, // Ensure type matches for icon
          name: resourceDetails.resourceName // Ensure name matches
        });
      } catch (error) {
        console.error('Error fetching resource details:', error);
        message.error('Failed to load resource details');
      } finally {
        setContentLoading(false);
      }
    } else {
      setSelectedComponent(item);
    }
  };

  const handleAddApplication = () => {
    if (!hasPermission('CREATE')) {
      message.error('You do not have permission to create applications in this space');
      return;
    }

    setEditingApp(null);
    setAppName('');
    setAppDescription('');
    setIsAppModalOpen(true);
  };

  const handleEditApplication = (app) => {
    if (!hasPermission('UPDATE')) {
      message.error('You do not have permission to edit applications in this space');
      return;
    }

    setEditingApp(app);
    setAppName(app.name);
    setAppDescription(app.description || '');
    setIsAppModalOpen(true);
  };

  const handleDeleteApplication = (app) => {
    if (!hasPermission('DELETE')) {
      message.error('You do not have permission to delete applications in this space');
      return;
    }

    Modal.confirm({
      title: 'Delete Application',
      content: `Are you sure you want to delete "${app.name}"? This will delete all associated resources, dataflows, and mappings.`,
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await PipelineService.deleteApplication(app.id);
          message.success('Application deleted successfully');

          if (selectedApplication?.id === app.id) {
            setSelectedApplication(null);
            setAllChildren([]); // Clear children as well
            setSelectedComponent(null);
          }

          await loadApplications();
        } catch (error) {
          message.error('Failed to delete application');
          console.error('Error deleting application:', error);
        }
      }
    });
  };

  const handleSaveApplication = async () => {
    if (!appName) {
      message.error('Please fill in application name');
      return;
    }

    try {
      if (editingApp) {
        const updatedApp = await PipelineService.updateApplication(editingApp.id, {
          name: appName,
          description: appDescription
        });
        message.success('Application updated successfully');
        setSelectedApplication(updatedApp);
      } else {
        await PipelineService.createApplication({
          name: appName,
          description: appDescription
        });
        message.success('Application created successfully');
      }
      setIsAppModalOpen(false);
      setEditingApp(null);
      await loadApplications();
    } catch (error) {
      message.error(editingApp ? 'Failed to update application' : 'Failed to create application');
      console.error('Error saving application:', error);
    }
  };

  // No longer needed: resource type selection handled within inline form
  const handleResourceSave = async (values) => {
    console.log('Save resource:', values);
    console.log('editingResource:', editingResource);
    console.log('isEditingResource:', isEditingResource);
    console.log('isCreatingResource:', isCreatingResource);
    try {
      if (editingResource) {
        console.log('UPDATE mode - updating resource ID:', editingResource.id);
        await ResourceService.updateResource(editingResource.id, values);
        message.success('Resource updated successfully');
      } else {
        // Find the RESOURCES section ID from allChildren
        const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
        if (!resourcesSection) {
          message.error('Resources section not found');
          return;
        }
        console.log('CREATE mode - creating new resource for section:', resourcesSection.id);
        await ResourceService.createResource(resourcesSection.id, values);
        message.success('Resource created successfully');
      }
      // Close inline form
      setIsCreatingResource(false);
      setIsEditingResource(false);
      setEditingResource(null);

      // Refresh application children to update section containers
      await loadApplicationChildren(selectedApplication.id);

      // Reload resources to show the updated list
      const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
      if (resourcesSection?.id) {
        await loadResources(resourcesSection.id);
      }

      // If a resource was selected and updated, re-fetch its details
      if (editingResource && selectedComponent?.id === editingResource.id) {
        const updatedResource = await ResourceService.getResourceById(editingResource.id);
        setSelectedComponent({
          ...updatedResource,
          itemType: 'RESOURCES',
          type: updatedResource.resourceType,
          name: updatedResource.resourceName
        });
      }
    } catch (error) {
      // Show specific error message for duplicate resources
      if (error.isDuplicate || error.message?.includes('already exists')) {
        message.error(error.message || 'A resource with this configuration already exists');
      } else {
        message.error('Failed to save resource');
      }
      console.error('Error saving resource:', error);
    }
  };

  const handleResourceDelete = (resourceId) => {
    Modal.confirm({
      title: 'Delete Resource',
      content: 'Are you sure you want to delete this resource? This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await ResourceService.deleteResource(resourceId);
          message.success('Resource deleted successfully');

          // Refresh resources
          await loadApplicationChildren(selectedApplication.id);

          // Reload resources to show the updated list
          const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
          if (resourcesSection?.id) {
            await loadResources(resourcesSection.id);
          }

          // If the deleted resource was selected, clear selection
          if (selectedComponent?.id === resourceId) {
            setSelectedComponent(null);
            setIsEditingResource(false);
          }
        } catch (error) {
          message.error('Failed to delete resource');
          console.error('Error deleting resource:', error);
        }
      }
    });
  };

  // ==================== MAPPING HANDLERS ====================

  const handleMappingAdd = () => {
    console.log('handleMappingAdd called');
    setEditingMapping(null);
    setIsEditingMapping(false);
    setIsCreatingMapping(true);
    setSelectedComponent(null);

    // Ensure resources are loaded for selection
    const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
    if (resourcesSection?.id && resources.length === 0) {
      loadResources(resourcesSection.id);
    }
  };

  const handleMappingEdit = (mapping) => {
    console.log('handleMappingEdit called', mapping);
    setEditingMapping(mapping);
    setIsEditingMapping(true);
    setIsCreatingMapping(false);
    // Set selected component to the mapping being edited
    setSelectedComponent({ ...mapping, itemType: 'MAPPINGS' });

    // Ensure resources are loaded
    const resourcesSection = allChildren.find(child => child.itemType === 'RESOURCES');
    if (resourcesSection?.id && resources.length === 0) {
      loadResources(resourcesSection.id);
    }
  };

  const handleMappingSave = async (mappingData) => {
    try {
      // Find the MAPPINGS section ID
      const mappingsSection = allChildren.find(child => child.itemType === 'MAPPINGS');

      if (editingMapping) {
        // Update existing mapping
        await MappingService.updateMapping(editingMapping.id, mappingData);
        message.success('Mapping updated successfully');
      } else {
        // Create new mapping - use MAPPINGS section ID
        if (!mappingsSection?.id) {
          message.error('MAPPINGS section not found');
          return;
        }
        await MappingService.createMapping(mappingsSection.id, mappingData);
        message.success('Mapping created successfully');
      }

      // Only close if we are creating a new mapping
      // If updating, we want to stay on the same page
      if (!editingMapping) {
        setIsCreatingMapping(false);
        setIsEditingMapping(false);
        setEditingMapping(null);
      }

      // Reload the mappings list
      if (mappingsSection?.id) {
        await loadMappings(mappingsSection.id);
      }
    } catch (error) {
      message.error('Failed to save mapping');
      console.error('Error saving mapping:', error);
    }
  };

  const handleMappingDelete = (mappingId) => {
    Modal.confirm({
      title: 'Delete Mapping',
      content: 'Are you sure you want to delete this mapping?',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await MappingService.deleteMapping(mappingId);
          message.success('Mapping deleted successfully');

          // Reload the mappings list
          const mappingsSection = allChildren.find(child => child.itemType === 'MAPPINGS');
          if (mappingsSection?.id) {
            await loadMappings(mappingsSection.id);
          }

          if (selectedComponent?.id === mappingId) {
            setSelectedComponent(null);
          }
        } catch (error) {
          message.error('Failed to delete mapping');
        }
      }
    });
  };

  // Loading state
  if (spaceLoading) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sidebar />
        <Layout>
          <AppHeader />
          <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 64px)', background: '#fafafa' }}>
            <Spin size="large" tip="Loading space..." />
          </Content>
        </Layout>
      </Layout>
    );
  }

  // No space selected
  if (!currentSpace) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sidebar />
        <Layout>
          <AppHeader />
          <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 64px)', background: '#fafafa' }}>
            <div style={{ textAlign: 'center', maxWidth: 500 }}>
              <InboxOutlined style={{ fontSize: 80, color: '#d9d9d9', marginBottom: 24 }} />
              <h2 style={{ fontSize: 24, color: '#262626', marginBottom: 12, fontWeight: 600 }}>
                No Space Selected
              </h2>
              <p style={{ fontSize: 15, color: '#8c8c8c', marginBottom: 32, lineHeight: 1.6 }}>
                Select a space from the header dropdown to manage pipelines, or create a new space to get started.
              </p>
              <Button type="primary" size="large" icon={<PlusOutlined />}>
                Create Space
              </Button>
            </div>
          </Content>
        </Layout>
      </Layout>
    );
  }

  // Space selected but no applications
  if (!applicationsLoading && applications.length === 0) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sidebar />
        <Layout>
          <AppHeader />
          <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 64px)', background: '#fafafa', padding: 40 }}>
            <div style={{ textAlign: 'center', maxWidth: 600 }}>
              <AppstoreOutlined style={{ fontSize: 80, color: '#d9d9d9', marginBottom: 24 }} />
              <h2 style={{ fontSize: 24, color: '#262626', marginBottom: 12, fontWeight: 600 }}>
                No Applications Yet
              </h2>
              <p style={{ fontSize: 15, color: '#8c8c8c', marginBottom: 32, lineHeight: 1.6 }}>
                Applications help you organize your data pipelines. Create your first application in <strong>{currentSpace.name}</strong> to get started.
              </p>
              {hasPermission('CREATE') && (
                <Button
                  type="primary"
                  size="large"
                  icon={<PlusOutlined />}
                  onClick={handleAddApplication}
                >
                  Create First Application
                </Button>
              )}
              {!hasPermission('CREATE') && (
                <p style={{ color: '#ff4d4f', fontSize: 13, marginTop: 16 }}>
                  You don't have permission to create applications in this space.
                </p>
              )}
            </div>
          </Content>
        </Layout>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar />

      <Layout>
        <AppHeader />

        <Content style={{ padding: 0, background: '#fff', display: 'flex', height: 'calc(100vh - 50px)' }}>
          {/* Left Panel - Applications (Resizable) */}
          <div style={{
            width: leftSidebarWidth,
            maxWidth: 300,
            borderRight: '1px solid #e8e8e8',
            background: '#fff',
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
            transition: 'width 0.3s ease'
          }}>
            {/* Resize Handle */}
            <div
              style={{
                width: '6px',
                cursor: 'col-resize',
                position: 'absolute',
                right: 0,
                top: 0,
                bottom: 0,
                background: 'transparent',
                zIndex: 10000,
                transition: 'background 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseDown={() => setIsResizingLeft(true)}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(24, 144, 255, 0.1)';
                const indicator = e.currentTarget.querySelector('.drag-indicator');
                if (indicator) indicator.style.opacity = '1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                const indicator = e.currentTarget.querySelector('.drag-indicator');
                if (indicator) indicator.style.opacity = '0.3';
              }}
            >
              {/* Drag Indicator */}
              <div
                className="drag-indicator"
                style={{
                  width: '2px',
                  height: '20px',
                  background: '#5a5c5f',
                  borderRadius: '1px',
                  opacity: 0.3,
                  transition: 'opacity 0.2s'
                }}
              />
            </div>

            {/* Collapse/Expand Button */}
            {leftSidebarWidth > 80 && (
              <Button
                type="text"
                icon={<MenuFoldOutlined />}
                size="small"
                onClick={toggleLeftSidebar}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: 12,
                  zIndex: 10002,
                  padding: '2px 4px',
                  fontSize: 12,
                  background: '#fff',
                  border: '1px solid #d9d9d9'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#1677ff'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#d9d9d9'}
                onMouseDown={(e) => {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.borderColor = '#1677ff';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.borderColor = '#1677ff';
                }}
                title="Collapse sidebar"
              />
            )}

            {leftSidebarWidth <= 80 && (
              <Button
                type="text"
                icon={<MenuUnfoldOutlined />}
                size="small"
                onClick={toggleLeftSidebar}
                style={{
                  position: 'absolute',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  top: 12,
                  zIndex: 10002,
                  padding: '4px',
                  fontSize: 14,
                  background: '#fff',
                  border: '1px solid #d9d9d9'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#1677ff'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#d9d9d9'}
                onMouseDown={(e) => {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.borderColor = '#1677ff';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.borderColor = '#1677ff';
                }}
                title="Expand sidebar"
              />
            )}

            <ApplicationPanel
              applications={applications}
              selectedApplication={selectedApplication}
              onSelect={handleSelectApplication}
              onAdd={handleAddApplication}
              onEdit={handleEditApplication}
              onDelete={handleDeleteApplication}
              loading={applicationsLoading}
              canCreate={hasPermission('CREATE')}
              canEdit={hasPermission('UPDATE')}
              canDelete={hasPermission('DELETE')}
              isCollapsed={leftSidebarWidth <= 80}
            />
          </div>

          {/* Middle Panel - Components */}
          {selectedApplication && (
            <ComponentPanel
              application={{
                ...selectedApplication,
                children: allChildren
              }}
              selectedItem={selectedComponent ? { type: 'component', item: selectedComponent } : null}
              onResourceClick={(item) => handleSelectComponent(item)}
              onResourceEdit={(item) => { setEditingResource(item); setIsEditingResource(true); }}
              onResourceDelete={handleResourceDelete}
              onResourceAdd={handleResourceAdd}
              onDataflowClick={(item) => handleSelectComponent(item)}
              onDataflowEdit={(item) => console.log('Edit dataflow:', item)}
              onDataflowDelete={(id) => console.log('Delete dataflow:', id)}
              onDataflowAdd={() => console.log('Add dataflow')}
              onMappingClick={(item) => handleMappingEdit(item)}
              onMappingEdit={handleMappingEdit}
              onMappingDelete={handleMappingDelete}
              onMappingAdd={handleMappingAdd}
              onSectionExpand={handleSectionExpand}
              loading={childrenLoading}
              loadingSection={loadingSection}
            />
          )}

          {/* Right Panel - Content */}
          {!selectedApplication ? (
            <div style={{ flex: 1, display: 'flex' }}>
              <WelcomeScreen />
            </div>
          ) : isCreatingResource ? (
            <ResourceCreationForm
              applicationId={selectedApplication?.id}
              resourceConfigs={resourceConfigs}
              onSuccess={handleResourceSave}
              onCancel={() => setIsCreatingResource(false)}
              onTypeChange={handleResourceTypeChange}
              mode="create"
            />
          ) : isEditingResource && selectedComponent ? (
            <ResourceCreationForm
              applicationId={selectedApplication?.id}
              resourceConfigs={resourceConfigs}
              initialValues={selectedComponent}
              onSuccess={handleResourceSave}
              onCancel={() => setIsEditingResource(false)}
              onTypeChange={handleResourceTypeChange}
              mode="edit"
            />
          ) : selectedComponent?.itemType === 'RESOURCES' ? (
            <ResourceView
              item={selectedComponent}
              appId={selectedApplication.id}
              resourceConfigs={resourceConfigs}
              onEdit={(appId, item) => {
                setEditingResource(item);
                setIsEditingResource(true);
                // Ensure selectedComponent is set to the item being edited
                if (!selectedComponent || selectedComponent.id !== item.id) {
                  setSelectedComponent({ ...item, itemType: 'RESOURCES' });
                }
              }}
              onDelete={(appId, resourceId) => handleResourceDelete(resourceId)}
            />
          ) : isCreatingMapping || isEditingMapping ? (
            <MappingEditor
              mapping={editingMapping}
              resources={resources}
              mappingId={editingMapping?.id || selectedComponent?.id}
              onSave={handleMappingSave}
              onCancel={(shouldDelete) => {
                if (shouldDelete && (editingMapping?.id || selectedComponent?.id)) {
                  // Delete the mapping
                  handleMappingDelete(editingMapping?.id || selectedComponent?.id);
                } else {
                  // Just close the editor
                  setIsCreatingMapping(false);
                  setIsEditingMapping(false);
                  setEditingMapping(null);
                  setSelectedComponent(null);
                }
              }}
            />
          ) : (
            <ContentPanel
              application={selectedApplication}
              component={selectedComponent}
              contentData={contentData}
              loading={contentLoading}
              spaceName={currentSpace?.name}
              onResourceAdd={handleResourceAdd}
            />
          )}
        </Content>
      </Layout>

      {/* App Modal */}
      <Modal
        title={editingApp ? "Edit Application" : "Create Application"}
        open={isAppModalOpen}
        onOk={handleSaveApplication}
        onCancel={() => {
          setIsAppModalOpen(false);
          setEditingApp(null);
        }}
        okText={editingApp ? "Save Changes" : "Create Application"}
      >
        <div style={{ marginTop: 16 }}>
          <Form layout="vertical">
            <Form.Item label="Application Name" required>
              <Input
                placeholder="e.g., Retail Data Pipeline, Sales Analytics"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                size="large"
              />
            </Form.Item>
            <Form.Item label="Description">
              <Input.TextArea
                placeholder="Optional description"
                value={appDescription}
                onChange={(e) => setAppDescription(e.target.value)}
                rows={3}
              />
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </Layout>
  );
}