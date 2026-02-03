import React, { useState, useEffect } from 'react';
import { Layout, Modal, message, Input, Form, Empty, Spin, Button } from 'antd';
import { 
  InboxOutlined, 
  PlusOutlined, 
  EnvironmentOutlined,
  FolderOpenOutlined 
} from '@ant-design/icons';
import Sidebar from './Sidebar';
import AppHeader from './AppHeader';
import EnvironmentPanel from './Environment/EnvironmentPanel';
import EnvironmentDetails from './Environment/EnvironmentDetails';
import ImportManager from './Environment/ImportManager';
import EnvironmentService from '../services/EnvironmentService';
import { useSpace } from './context/SpaceContext';

const { Content } = Layout;

export default function EnvironmentSettings() {
  const { currentSpace, hasPermission, loading: spaceLoading } = useSpace();
  const [environments, setEnvironments] = useState([]);
  const [variables, setVariables] = useState([]);
  const [selectedEnv, setSelectedEnv] = useState(null);
  const [isEnvModalOpen, setIsEnvModalOpen] = useState(false);
  const [editingEnv, setEditingEnv] = useState(null);
  const [importManagerOpen, setImportManagerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [variablesLoading, setVariablesLoading] = useState(false);
  
  const [envName, setEnvName] = useState('');
  const [envDescription, setEnvDescription] = useState('');

  // Load environments when space changes
  useEffect(() => {
    if (currentSpace?.id) {
      loadEnvironments();
    } else {
      setEnvironments([]);
      setSelectedEnv(null);
      setVariables([]);
    }
  }, [currentSpace?.id]);

  // Load variables when environment is selected
  useEffect(() => {
    if (selectedEnv && selectedEnv.id) {
      loadVariables(selectedEnv.id);
    } else {
      setVariables([]);
    }
  }, [selectedEnv?.id]);

  const loadEnvironments = async () => {
    if (!currentSpace?.id) return;
    
    try {
      setLoading(true);
      const data = await EnvironmentService.getAllEnvironments(currentSpace.id);
      setEnvironments(data);
      if (data.length > 0 && !selectedEnv) {
        setSelectedEnv(data[0]);
      }
    } catch (error) {
      console.log('No environments found or error loading:', error.message);
      setEnvironments([]);
    } finally {
      setLoading(false);
    }
  };

  const loadVariables = async (environmentId) => {
    try {
      setVariablesLoading(true);
      const data = await EnvironmentService.getVariablesByEnvironment(environmentId);
      setVariables(data.map(v => ({ ...v, isNew: false })));
    } catch (error) {
      console.log('No variables found for environment:', environmentId);
      setVariables([]);
    } finally {
      setVariablesLoading(false);
    }
  };

  const handleSelectEnvironment = (env) => {
    if (env.id !== selectedEnv?.id) {
      const hasUnsavedVariable = variables.some(v => v.isNew);
      
      if (hasUnsavedVariable) {
        Modal.confirm({
          title: 'Unsaved Changes',
          content: 'You have an unsaved variable. Do you want to discard it?',
          okText: 'Discard',
          cancelText: 'Cancel',
          onOk: () => {
            setSelectedEnv(env);
            setVariables([]);
          }
        });
      } else {
        setSelectedEnv(env);
        setVariables([]);
      }
    }
  };

  const handleReorderEnvironments = async (newOrder) => {
    setEnvironments(newOrder);
    
    try {
      const orderPayload = newOrder.map(env => ({ id: env.id }));
      await EnvironmentService.bulkReorderEnvironments(orderPayload);
    } catch (error) {
      console.error('Error updating environment order:', error);
      message.error('Failed to update environment order');
      await loadEnvironments();
    }
  };

  const handleAddEnvironment = () => {
    if (!hasPermission('CREATE')) {
      message.error('You do not have permission to create environments in this space');
      return;
    }
    
    setEditingEnv(null);
    setEnvName('');
    setEnvDescription('');
    setIsEnvModalOpen(true);
  };

  const handleEditEnvironment = (env) => {
    if (!hasPermission('UPDATE')) {
      message.error('You do not have permission to edit environments in this space');
      return;
    }
    
    setEditingEnv(env);
    setEnvName(env.name);
    setEnvDescription(env.description || '');
    setIsEnvModalOpen(true);
  };

  const handleDeleteEnvironment = (env) => {
    if (!hasPermission('DELETE')) {
      message.error('You do not have permission to delete environments in this space');
      return;
    }
    
    Modal.confirm({
      title: 'Delete Environment',
      content: `Are you sure you want to delete "${env.name}"?`,
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await EnvironmentService.deleteEnvironment(env.id);
          message.success('Environment deleted successfully');
          
          if (selectedEnv?.id === env.id) {
            setSelectedEnv(null);
          }
          
          await loadEnvironments();
        } catch (error) {
          message.error('Failed to delete environment');
          console.error('Error deleting environment:', error);
        }
      }
    });
  };

  const handleDuplicateEnvironment = async (env) => {
    if (!hasPermission('CREATE')) {
      message.error('You do not have permission to duplicate environments in this space');
      return;
    }
    
    try {
      const duplicateName = `${env.name} (Copy)`;
      const newEnv = await EnvironmentService.createEnvironment({
        name: duplicateName,
        description: env.description || ''
      });
      
      const originalVariables = await EnvironmentService.getVariablesByEnvironment(env.id);
      
      for (const variable of originalVariables) {
        await EnvironmentService.createVariable(newEnv.id, {
          key: variable.key,
          value: variable.value,
          type: variable.type,
          description: variable.description,
          envId: newEnv.id
        });
      }
      
      message.success('Environment duplicated successfully');
      await loadEnvironments();
      setSelectedEnv(newEnv);
    } catch (error) {
      message.error('Failed to duplicate environment');
      console.error('Error duplicating environment:', error);
    }
  };

  const handleSaveEnvironment = async () => {
    if (!envName) {
      message.error('Please fill in environment name');
      return;
    }

    try {
      if (editingEnv) {
        const updatedEnv = await EnvironmentService.updateEnvironment(editingEnv.id, {
          name: envName,
          description: envDescription
        });
        message.success('Environment updated successfully');
        setSelectedEnv(updatedEnv);
      } else {
        await EnvironmentService.createEnvironment({
          name: envName,
          description: envDescription
        });
        message.success('Environment created successfully');
      }
      await loadEnvironments();
      setIsEnvModalOpen(false);
    } catch (error) {
      message.error(editingEnv ? 'Failed to update environment' : 'Failed to create environment');
      console.error('Error saving environment:', error);
    }
  };

  const handleAddVariable = () => {
    if (!hasPermission('CREATE')) {
      message.error('You do not have permission to add variables in this space');
      return;
    }

    // Check if there's already an unsaved variable being edited
    const hasUnsavedVariable = variables.some(v => v.isNew);
    if (hasUnsavedVariable) {
      message.warning('Please save or cancel the current variable first');
      return;
    }

    const newVariable = {
      id: `new_${Date.now()}`,
      key: '',
      value: '',
      type: '',
      description: '',
      isNew: true,
      version: 1,
      updatedAt: new Date().toISOString(),
      updatedBy: 'current-user'
    };

    console.log('Adding new variable:', newVariable);
    setVariables([...variables, newVariable]);
  };

const handleEditVariable = async (variable) => {
  if (!hasPermission('UPDATE') && !variable.isNew) {
    message.error('You do not have permission to edit variables in this space');
    return;
  }

  if (!hasPermission('CREATE') && variable.isNew) {
    message.error('You do not have permission to create variables in this space');
    return;
  }

  try {
    // Check if this is a new variable by checking the ID pattern
    const isNewVariable = variable.isNew || (typeof variable.id === 'string' && variable.id.startsWith('new_'));
    
    if (isNewVariable) {
      console.log('Creating NEW variable for environment:', selectedEnv.id);
      // Creating new variable
      const createdVariable = await EnvironmentService.createVariable(selectedEnv.id, {
        key: variable.key,
        value: variable.value,
        type: variable.type,
        version: '1.0',
        description: variable.description
      });
      
      console.log('Created variable response:', createdVariable);
      
      // Remove the temporary variable and add the real one
      setVariables(prev => prev.map(v => v.id === variable.id ? { ...createdVariable, isNew: false } : v));
      message.success('Variable created successfully');
    } else {
      console.log('Updating EXISTING variable:', variable.id, 'for environment:', selectedEnv.id);
      // Updating existing variable
      const updatedVariable = await EnvironmentService.updateVariable(variable.id, {
        key: variable.key,
        value: variable.value,
        type: variable.type,
        version: variable.version || '1.0',
        description: variable.description,
        environmentId: selectedEnv.id
      });
      
      console.log('Updated variable response:', updatedVariable);
      
      setVariables(prev => prev.map(v => v.id === variable.id ? updatedVariable : v));
      message.success('Variable updated successfully');
    }
  } catch (error) {
    message.error('Failed to save variable');
    console.error('Error saving variable:', error);
    console.error('Error details:', error.response?.data);
  }
};

const handleDeleteVariable = async (variableId, isCanceling = false) => {
  const variable = variables.find(v => v.id === variableId);
  
  if (variable?.isNew || isCanceling) {
    // Just remove from state if it's a new unsaved variable
    setVariables(variables.filter(v => v.id !== variableId));
    return;
  }

  if (!hasPermission('DELETE')) {
    message.error('You do not have permission to delete variables in this space');
    return;
  }

  Modal.confirm({
    title: 'Delete Variable',
    content: `Are you sure you want to delete "${variable.key}"?`,
    okText: 'Delete',
    okType: 'danger',
    onOk: async () => {
      try {
        await EnvironmentService.deleteVariable(variableId, selectedEnv.id);  // ✅ Pass environmentId
        setVariables(variables.filter(v => v.id !== variableId));
        message.success('Variable deleted successfully');
      } catch (error) {
        message.error('Failed to delete variable');
        console.error('Error deleting variable:', error);
      }
    }
  });
};

  const handleCopyVariable = (value) => {
    navigator.clipboard.writeText(value);
    message.success('Value copied to clipboard');
  };

  const handleImportFromAzure = async (importedVariables) => {
    if (!hasPermission('CREATE')) {
      message.error('You do not have permission to import variables in this space');
      return;
    }

    try {
      for (const variable of importedVariables) {
        await EnvironmentService.createVariable(selectedEnv.id, {
          key: variable.key,
          value: variable.value,
          type: variable.type,
          description: variable.description,
          envId: selectedEnv.id
        });
      }
      
      await loadVariables(selectedEnv.id);
      message.success(`Imported ${importedVariables.length} variable(s) successfully`);
    } catch (error) {
      message.error('Failed to import variables');
      console.error('Error importing variables:', error);
    }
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
                Select a space from the header dropdown to manage environments, or create a new space to get started.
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

  // Space selected but no environments
  if (!loading && environments.length === 0) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Sidebar />
        <Layout>
          <AppHeader />
          <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 64px)', background: '#fafafa', padding: 40 }}>
            <div style={{ textAlign: 'center', maxWidth: 600 }}>
              <EnvironmentOutlined style={{ fontSize: 80, color: '#d9d9d9', marginBottom: 24 }} />
              <h2 style={{ fontSize: 24, color: '#262626', marginBottom: 12, fontWeight: 600 }}>
                No Environments Yet
              </h2>
              <p style={{ fontSize: 15, color: '#8c8c8c', marginBottom: 32, lineHeight: 1.6 }}>
                Environments help you manage different configurations for your APIs. Create your first environment in <strong>{currentSpace.name}</strong> to get started.
              </p>
              {hasPermission('CREATE') && (
                <Button 
                  type="primary" 
                  size="large" 
                  icon={<PlusOutlined />}
                  onClick={handleAddEnvironment}
                >
                  Create First Environment
                </Button>
              )}
              {!hasPermission('CREATE') && (
                <p style={{ color: '#ff4d4f', fontSize: 13, marginTop: 16 }}>
                  You don't have permission to create environments in this space.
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
        
        <Content style={{ padding: 0, background: '#fff', display: 'flex', height: 'calc(100vh - 64px)' }}>
          <EnvironmentPanel
            environments={environments}
            selectedEnv={selectedEnv}
            onSelect={handleSelectEnvironment}
            onAdd={handleAddEnvironment}
            onEdit={handleEditEnvironment}
            onDelete={handleDeleteEnvironment}
            onDuplicate={handleDuplicateEnvironment}
            onReorder={handleReorderEnvironments}
            loading={loading}
            canCreate={hasPermission('CREATE')}
            canEdit={hasPermission('UPDATE')}
            canDelete={hasPermission('DELETE')}
          />

          <EnvironmentDetails
            environment={selectedEnv}
            variables={variables}
            onEdit={() => handleEditEnvironment(selectedEnv)}
            onDelete={() => handleDeleteEnvironment(selectedEnv)}
            onAddVariable={handleAddVariable}
            onEditVariable={handleEditVariable}
            onDeleteVariable={handleDeleteVariable}
            onCopyVariable={handleCopyVariable}
            onOpenImportManager={() => setImportManagerOpen(true)}
            loading={variablesLoading}
            canCreate={hasPermission('CREATE')}
            canEdit={hasPermission('UPDATE')}
            canDelete={hasPermission('DELETE')}
            spaceName={currentSpace.name}
          />
        </Content>
      </Layout>

      <Modal
        title={editingEnv ? 'Edit Environment' : 'New Environment'}
        open={isEnvModalOpen}
        onOk={handleSaveEnvironment}
        onCancel={() => setIsEnvModalOpen(false)}
        width={480}
      >
        <div style={{ marginTop: 16 }}>
          <Form layout="vertical">
            <Form.Item label="Environment Name" required>
              <Input 
                placeholder="e.g., Development, Staging, Production"
                value={envName}
                onChange={(e) => setEnvName(e.target.value)}
                size="large"
              />
            </Form.Item>
            <Form.Item label="Description">
              <Input.TextArea 
                placeholder="Optional description"
                value={envDescription}
                onChange={(e) => setEnvDescription(e.target.value)}
                rows={3}
              />
            </Form.Item>
          </Form>
        </div>
      </Modal>

      <ImportManager
        open={importManagerOpen}
        onClose={() => setImportManagerOpen(false)}
        onImport={handleImportFromAzure}
        currentEnvironment={selectedEnv?.name}
      />
    </Layout>
  );
}