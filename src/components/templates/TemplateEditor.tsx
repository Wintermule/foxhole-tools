import React, { useState, useMemo } from 'react';
import { Combobox } from '@headlessui/react';
import { motion, AnimatePresence } from 'motion/react';
import { RoleLibraryService, Role } from '../../lib/services/role-library-service';
import type { TemplateEditorProps, TemplateRole, SquadTemplate } from './types';

export const TemplateEditor: React.FC<TemplateEditorProps> = ({
  mode,
  template,
  userContext,
  availableTemplates,
  onSave,
  onCancel,
  onDelete,
  onDuplicate,
}) => {
  const [name, setName] = useState(template?.name || '');
  const [description, setDescription] = useState(template?.description || '');
  const [criticalRoles, setCriticalRoles] = useState<TemplateRole[]>(template?.criticalRoles || []);
  const [recommendedRoles, setRecommendedRoles] = useState<TemplateRole[]>(template?.recommendedRoles || []);
  const [fillerRoles, setFillerRoles] = useState<TemplateRole[]>(template?.fillerRoles || []);
  const [minSize, setMinSize] = useState(template?.recommendedMinSize?.toString() || '5');
  const [optimalSize, setOptimalSize] = useState(template?.recommendedOptimalSize?.toString() || '8-12');
  const [visibility, setVisibility] = useState<'private' | 'regiment' | 'public'>(
    mode === 'system-default' ? 'public' : template?.visibility || 'private'
  );

  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [roleDialogMode, setRoleDialogMode] = useState<'add' | 'edit'>('add');
  const [roleDialogPriority, setRoleDialogPriority] = useState<'critical' | 'recommended' | 'filler'>('critical');
  const [editingRole, setEditingRole] = useState<TemplateRole | null>(null);
  const [roleDialogName, setRoleDialogName] = useState('');
  const [roleDialogDescription, setRoleDialogDescription] = useState('');
  const [roleDialogCategory, setRoleDialogCategory] = useState<Role['category']>('combat');

  const [activeCombobox, setActiveCombobox] = useState<'critical' | 'recommended' | 'filler' | null>(null);
  const [comboboxQuery, setComboboxQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Role['category'] | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showCustomRoleForm, setShowCustomRoleForm] = useState(false);
  const [customRoleName, setCustomRoleName] = useState('');
  const [customRoleDescription, setCustomRoleDescription] = useState('');
  const [customRoleCategory, setCustomRoleCategory] = useState<Role['category']>('combat');
  const [customRoleErrors, setCustomRoleErrors] = useState<string[]>([]);
  const [customRoleSaveScope, setCustomRoleSaveScope] = useState<'local' | 'profile'>('profile');
  const [ephemeralRoles, setEphemeralRoles] = useState<Role[]>([]);
  const [roleVersion, setRoleVersion] = useState(0);

  const roleLibraryService = useMemo(() => {
    if (!userContext) return null;
    return new RoleLibraryService({
      tenantId: userContext.regimentId,
      userId: userContext.userId,
    });
  }, [userContext]);

  const [allRoles, setAllRoles] = useState<Role[]>([]);

  React.useEffect(() => {
    const loadRoles = () => {
      if (roleLibraryService) {
        roleLibraryService.getAll().then(roles => {
          setAllRoles(roles);
        });
      }
    };

    loadRoles();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'foxhole_custom_roles') {
        roleLibraryService?.refreshFromStorage();
        loadRoles();
        setRoleVersion(prev => prev + 1);
      }
    };

    const handleRolesChanged = () => {
      roleLibraryService?.refreshFromStorage();
      loadRoles();
      setRoleVersion(prev => prev + 1);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('rolesChanged', handleRolesChanged);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('rolesChanged', handleRolesChanged);
    };
  }, [roleLibraryService]);

  const filteredRoles = useMemo(() => {
    let filtered = [...allRoles, ...ephemeralRoles];
    if (selectedCategory) {
      filtered = filtered.filter(r => r.category === selectedCategory);
    }
    if (comboboxQuery) {
      filtered = filtered.filter(r =>
        r.name.toLowerCase().includes(comboboxQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(comboboxQuery.toLowerCase())
      );
    }
    return filtered;
  }, [allRoles, ephemeralRoles, selectedCategory, comboboxQuery]);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<TemplateRole | null>(null);

  const [errors, setErrors] = useState<string[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(template?.id || null);
  const [isEditMode, setIsEditMode] = useState(!!template);
  const [templateDeleteDialogOpen, setTemplateDeleteDialogOpen] = useState(false);

  const handleAddCriticalRole = () => {
    setActiveCombobox('critical');
    setComboboxQuery('');
    setSelectedCategory(null);
    setSelectedRole(null);
  };

  const handleAddRecommendedRole = () => {
    setActiveCombobox('recommended');
    setComboboxQuery('');
    setSelectedCategory(null);
    setSelectedRole(null);
  };

  const handleSelectRole = (role: Role | null) => {
    if (!role) return;

    const newRole: TemplateRole = {
      id: `role-${Date.now()}`,
      roleId: role.id,
      roleType: role.name,
      description: role.description,
      priority: activeCombobox || 'critical',
    };

    if ((activeCombobox || 'critical') === 'critical') {
      setCriticalRoles(prev => [...prev, newRole]);
    } else if (activeCombobox === 'recommended') {
      setRecommendedRoles(prev => [...prev, newRole]);
    } else if (activeCombobox === 'filler') {
      setFillerRoles(prev => [...prev, newRole]);
    }

    setActiveCombobox(null);
    setComboboxQuery('');
    setSelectedRole(null);
  };

  const handleAddFillerRole = () => {
    setActiveCombobox('filler');
    setComboboxQuery('');
    setSelectedCategory(null);
    setSelectedRole(null);
  };

  const handleAddNewRole = () => {
    setShowCustomRoleForm(true);
    setActiveCombobox(null);
    setCustomRoleName('');
    setCustomRoleDescription('');
    setCustomRoleCategory('combat');
    setCustomRoleErrors([]);
  };

  const isEphemeralRole = (role: Role): boolean => {
    return ephemeralRoles.some(er => er.id === role.id);
  };

  const getRoleDisplayName = React.useCallback((templateRole: TemplateRole): string => {
    if (templateRole.roleId) {
      const role = allRoles.find(r => r.id === templateRole.roleId) ||
                   ephemeralRoles.find(r => r.id === templateRole.roleId);
      if (role) return role.name;
    }
    return templateRole.roleType;
  }, [allRoles, ephemeralRoles]);

  const handleSaveCustomRole = async () => {
    if (!roleLibraryService) return;

    const errors: string[] = [];
    if (!customRoleName.trim()) {
      errors.push('Role name is required');
    }

    if (errors.length > 0) {
      setCustomRoleErrors(errors);
      return;
    }

    try {
      let roleToAdd: Role;

      if (customRoleSaveScope === 'profile') {
        roleToAdd = await roleLibraryService.create({
          name: customRoleName,
          description: customRoleDescription,
          category: customRoleCategory,
          isSystemDefault: false,
        });

        setAllRoles(prev => [...prev, roleToAdd]);
      } else {
        roleToAdd = {
          id: `temp_role_${Date.now()}`,
          name: customRoleName,
          description: customRoleDescription,
          category: customRoleCategory,
          isSystemDefault: false,
        };

        setEphemeralRoles(prev => [...prev, roleToAdd]);
      }

      const templateRole: TemplateRole = {
        id: `role-${Date.now()}`,
        roleId: roleToAdd.id,
        roleType: roleToAdd.name,
        description: roleToAdd.description,
        priority: activeCombobox || 'critical',
      };

      if ((activeCombobox || 'critical') === 'critical') {
        setCriticalRoles(prev => [...prev, templateRole]);
      } else {
        setRecommendedRoles(prev => [...prev, templateRole]);
      }

      setShowCustomRoleForm(false);
      setCustomRoleName('');
      setCustomRoleDescription('');
      setCustomRoleErrors([]);
      setCustomRoleSaveScope('profile');
    } catch (error) {
      setCustomRoleErrors([String(error)]);
    }
  };

  const handleCancelCustomRole = () => {
    setShowCustomRoleForm(false);
    setCustomRoleName('');
    setCustomRoleDescription('');
    setCustomRoleErrors([]);
    setCustomRoleSaveScope('profile');
  };

  const handleEditRole = (role: TemplateRole) => {
    setRoleDialogMode('edit');
    setEditingRole(role);
    setRoleDialogPriority(role.priority);
    setRoleDialogName(getRoleDisplayName(role));
    const linkedRole = role.roleId ? (allRoles.find(r => r.id === role.roleId) || ephemeralRoles.find(r => r.id === role.roleId)) : null;
    setRoleDialogDescription(linkedRole?.description || role.description);
    setRoleDialogCategory(linkedRole?.category || 'combat');
    setRoleDialogOpen(true);
  };

  const handleSaveRole = async () => {
    if (editingRole?.roleId && roleLibraryService) {
      const linkedRole = allRoles.find(r => r.id === editingRole.roleId) || ephemeralRoles.find(r => r.id === editingRole.roleId);
      if (linkedRole) {
        try {
          await roleLibraryService.update(editingRole.roleId, {
            ...linkedRole,
            name: roleDialogName,
            description: roleDialogDescription,
            category: roleDialogCategory,
          });
          setAllRoles(prev => prev.map(r => r.id === editingRole.roleId ? { ...r, name: roleDialogName, description: roleDialogDescription, category: roleDialogCategory } : r));
          setRoleVersion(prev => prev + 1);
        } catch (error) {
          console.error('Failed to update role:', error);
        }
      }
    }

    const newRole: TemplateRole = {
      id: editingRole?.id || `role-${Date.now()}`,
      roleId: editingRole?.roleId,
      roleType: roleDialogName,
      description: roleDialogDescription,
      priority: roleDialogPriority,
    };

    if (roleDialogMode === 'edit' && editingRole) {
      if (editingRole.priority !== roleDialogPriority) {
        setCriticalRoles(prev => prev.filter(r => r.id !== editingRole.id));
        setRecommendedRoles(prev => prev.filter(r => r.id !== editingRole.id));
        setFillerRoles(prev => prev.filter(r => r.id !== editingRole.id));
      }
      if (roleDialogPriority === 'critical') {
        setCriticalRoles(prev => editingRole.priority === 'critical' ? prev.map(r => (r.id === editingRole.id ? newRole : r)) : [...prev, newRole]);
      } else if (roleDialogPriority === 'recommended') {
        setRecommendedRoles(prev => editingRole.priority === 'recommended' ? prev.map(r => (r.id === editingRole.id ? newRole : r)) : [...prev, newRole]);
      } else if (roleDialogPriority === 'filler') {
        setFillerRoles(prev => editingRole.priority === 'filler' ? prev.map(r => (r.id === editingRole.id ? newRole : r)) : [...prev, newRole]);
      }
    } else {
      const ephemeralRole: Role = {
        id: `ephemeral-${Date.now()}`,
        name: roleDialogName,
        description: roleDialogDescription,
        category: roleDialogCategory,
        isSystemDefault: false,
      };
      setEphemeralRoles(prev => [...prev, ephemeralRole]);

      const roleWithId: TemplateRole = {
        ...newRole,
        roleId: ephemeralRole.id,
      };

      if (roleDialogPriority === 'critical') {
        setCriticalRoles(prev => [...prev, roleWithId]);
      } else if (roleDialogPriority === 'recommended') {
        setRecommendedRoles(prev => [...prev, roleWithId]);
      } else if (roleDialogPriority === 'filler') {
        setFillerRoles(prev => [...prev, roleWithId]);
      }
    }

    setRoleDialogOpen(false);
    setEditingRole(null);
  };

  const handleRemoveRole = (role: TemplateRole) => {
    setRoleToDelete(role);
    setDeleteDialogOpen(true);
  };

  const confirmRemoveRole = () => {
    if (!roleToDelete) return;

    if (roleToDelete.priority === 'critical') {
      setCriticalRoles(prev => prev.filter(r => r.id !== roleToDelete.id));
    } else if (roleToDelete.priority === 'recommended') {
      setRecommendedRoles(prev => prev.filter(r => r.id !== roleToDelete.id));
    } else if (roleToDelete.priority === 'filler') {
      setFillerRoles(prev => prev.filter(r => r.id !== roleToDelete.id));
    }

    setDeleteDialogOpen(false);
    setRoleToDelete(null);
  };

  const handleSelectTemplate = (template: SquadTemplate) => {
    setSelectedTemplateId(template.id || null);
    setIsEditMode(true);
    setName(template.name);
    setDescription(template.description);
    setCriticalRoles(template.criticalRoles);
    setRecommendedRoles(template.recommendedRoles);
    setFillerRoles(template.fillerRoles || []);
    setMinSize(template.recommendedMinSize.toString());
    setOptimalSize(template.recommendedOptimalSize.toString());
    setVisibility(template.visibility);
  };

  const handleNewTemplate = () => {
    setSelectedTemplateId(null);
    setIsEditMode(false);
    setName('');
    setDescription('');
    setCriticalRoles([]);
    setRecommendedRoles([]);
    setFillerRoles([]);
    setMinSize('5');
    setOptimalSize('8-12');
    setVisibility('private');
  };

  const handleDuplicate = () => {
    setSelectedTemplateId(null);
    setIsEditMode(false);
    setName(`Copy of ${name}`);
  };

  const handleDeleteTemplate = () => {
    setTemplateDeleteDialogOpen(true);
  };

  const confirmDeleteTemplate = () => {
    if (selectedTemplateId && onDelete) {
      onDelete(selectedTemplateId);
      setTemplateDeleteDialogOpen(false);
      handleNewTemplate();
    }
  };

  const validate = (): boolean => {
    const newErrors: string[] = [];

    if (!name.trim()) {
      newErrors.push('Template name is required');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSave = (isDraft: boolean = false) => {
    if (!validate()) return;

    const templateData: SquadTemplate = {
      name,
      description,
      criticalRoles,
      recommendedRoles,
      fillerRoles,
      recommendedMinSize: parseInt(minSize) || 5,
      recommendedOptimalSize: optimalSize,
      visibility,
      isSystemDefault: mode === 'system-default',
      isDraft,
      ...(mode === 'custom' && userContext
        ? {
            tenantId: userContext.regimentId,
            createdBy: userContext.userId,
          }
        : {}),
    };

    onSave(templateData);
  };

  const getVisibilityOptions = () => {
    if (mode === 'system-default') {
      return [{ value: 'public', label: 'Public' }];
    }

    const options = [{ value: 'private', label: 'Private' }];

    if (userContext?.isRegimentLeader) {
      options.push({ value: 'regiment', label: 'Regiment' });
    }

    options.push({ value: 'public', label: 'Public' });

    return options;
  };

  const currentTemplate = availableTemplates?.find(t => t.id === selectedTemplateId);

  return (
    <div className="flex h-full">
      {availableTemplates && availableTemplates.length > 0 && (
        <div
          data-testid="template-list-sidebar"
          className="w-64 bg-slate-800 border-r border-slate-700 overflow-y-auto flex-shrink-0"
        >
          <div className="p-4">
            <button
              onClick={handleNewTemplate}
              className="w-full mb-4 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium"
            >
              + New Template
            </button>
            <div className="space-y-2">
              {availableTemplates.map(tmpl => (
                <div
                  key={tmpl.id}
                  onClick={() => handleSelectTemplate(tmpl)}
                  className={`p-3 rounded cursor-pointer border ${
                    selectedTemplateId === tmpl.id
                      ? 'bg-blue-900/30 border-blue-500'
                      : 'bg-slate-700 border-slate-600 hover:bg-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{tmpl.name}</span>
                    {tmpl.isSystemDefault && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-amber-600/20 border border-amber-500/30 rounded text-amber-400">
                        SYSTEM
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1 truncate">{tmpl.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-6" aria-hidden={roleDialogOpen}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">
            {isEditMode ? 'Edit Template' : mode === 'system-default' ? 'Create System Default Template' : 'Create Custom Template'}
          </h2>
          <div className="flex gap-2">
            {isEditMode && currentTemplate && !currentTemplate.isSystemDefault && onDelete && (
              <button
                onClick={handleDeleteTemplate}
                className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-600/50 rounded text-sm"
              >
                Delete Template
              </button>
            )}
            {isEditMode && (
              <button
                onClick={handleDuplicate}
                className="px-3 py-1.5 bg-slate-600 hover:bg-slate-500 text-white rounded text-sm"
              >
                Duplicate
              </button>
            )}
          </div>
        </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="template-name" className="block text-sm font-medium text-slate-300 mb-1">Template Name</label>
          <input
            id="template-name"
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            aria-label="Template Name"
            className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="template-description" className="block text-sm font-medium text-slate-300 mb-1">Description</label>
          <textarea
            id="template-description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            aria-label="Template Description"
            rows={3}
            className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {mode === 'custom' && (
          <div>
            <label htmlFor="visibility" className="block text-sm font-medium text-slate-300 mb-1">Visibility</label>
            <select id="visibility" value={visibility} onChange={e => setVisibility(e.target.value as any)} aria-label="Visibility" className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              {getVisibilityOptions().map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="space-y-6 mt-6">
        <div className="mb-4">
          <button
            onClick={() => {
              setRoleDialogMode('add');
              setEditingRole(null);
              setRoleDialogName('');
              setRoleDialogDescription('');
              setRoleDialogCategory('combat');
              setRoleDialogPriority('critical');
              setRoleDialogOpen(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-sm"
          >
            + Create Custom Role
          </button>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-300 uppercase mb-3">CRITICAL ROLES</h3>
          <div className="space-y-2">
            <AnimatePresence>
              {criticalRoles.map(role => (
                <motion.div
                  key={`${role.id}-${roleVersion}`}
                  data-testid="role-card"
                  className="flex items-center justify-between p-3 bg-slate-800 border border-slate-600 rounded"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                  layout
                >
                  <div>
                    <span className="text-white font-medium">{getRoleDisplayName(role)}</span>
                    <span data-testid="role-priority" className="ml-2 text-xs px-2 py-0.5 bg-red-900/30 border border-red-700/50 rounded text-red-400">Critical</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEditRole(role)} aria-label="Edit role" className="px-2 py-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 rounded">
                      Edit
                    </button>
                    <button onClick={() => handleRemoveRole(role)} aria-label="Remove role" className="px-2 py-1 text-xs bg-red-900/20 hover:bg-red-900/30 text-red-400 rounded">
                      Remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="relative mt-2">
            <Combobox value={selectedRole} onChange={(role) => {
              if (role) {
                handleSelectRole(role, 'critical')
              }
            }}>
              <Combobox.Input
                placeholder="Add critical role..."
                className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onFocus={() => setActiveCombobox('critical')}
                onChange={(e) => {
                  setComboboxQuery(e.target.value)
                  if (activeCombobox !== 'critical') setActiveCombobox('critical')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setActiveCombobox(null)
                    setShowCustomRoleForm(false)
                  }
                }}
                displayValue={(role: Role | null) => role?.name || comboboxQuery}
                aria-label="Add critical role"
                aria-autocomplete="list"
              />
              {activeCombobox === 'critical' && !showCustomRoleForm && (
                <div
                  role="listbox"
                  className="absolute z-10 w-full mt-1 max-h-80 overflow-auto bg-slate-800 border border-slate-600 rounded shadow-xl"
                >
                  {/* Category filters */}
                  <div className="flex gap-2 p-2 border-b border-slate-700">
                    {[
                      { value: null, label: 'All Categories' },
                      { value: 'combat', label: 'Combat' },
                      { value: 'support', label: 'Support' },
                      { value: 'logistics', label: 'Logistics' },
                      { value: 'vehicle', label: 'Vehicle' },
                    ].map((cat) => (
                      <button
                        key={cat.label}
                        onClick={() => setSelectedCategory(cat.value as any)}
                        className={`px-2 py-1 text-xs rounded ${
                          selectedCategory === cat.value
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                        role="button"
                        aria-label={cat.label}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Create custom role option */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setShowCustomRoleForm(true)
                    }}
                    className="w-full px-4 py-3 cursor-pointer bg-blue-900/30 hover:bg-blue-900/50 border-b border-slate-700 text-left"
                  >
                    <span className="text-blue-400 font-medium highlight">+ Create custom role...</span>
                  </button>

                  {/* Role options */}
                  {filteredRoles.map((role) => (
                    <div
                      key={role.id}
                      role="option"
                      onClick={() => handleSelectRole(role, 'critical')}
                      className="px-4 py-3 cursor-pointer text-slate-200 hover:bg-blue-600 hover:text-white"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className={`flex items-center gap-2 ${!role.isSystemDefault ? 'custom' : ''}`}>
                            {role.icon && <span>{role.icon}</span>}
                            <span className="font-medium">{role.name}</span>
                            {isEphemeralRole(role) && (
                              <span className="badge-temp text-xs px-1.5 py-0.5 bg-orange-600/20 border border-orange-500/30 rounded text-orange-400">
                                TEMP
                              </span>
                            )}
                            {!role.isSystemDefault && !isEphemeralRole(role) && (
                              <span className="text-xs px-1.5 py-0.5 bg-amber-600/20 border border-amber-500/30 rounded text-amber-400">
                                CUSTOM
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-400 mt-1">{role.description}</p>
                        </div>
                        <span className="text-xs text-slate-500">{role.category}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Combobox>

            {/* Inline custom role form */}
            {showCustomRoleForm && activeCombobox === 'critical' && (
              <div className="mt-2 p-4 bg-slate-700/50 border border-slate-600 rounded">
                <h4 className="text-sm font-bold text-white mb-3">CREATE CUSTOM ROLE</h4>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Role name..."
                    value={customRoleName}
                    onChange={(e) => setCustomRoleName(e.target.value)}
                    aria-label="Role Name"
                    role="textbox"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <textarea
                    placeholder="Description..."
                    value={customRoleDescription}
                    onChange={(e) => setCustomRoleDescription(e.target.value)}
                    aria-label="Description"
                    role="textbox"
                    rows={2}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={customRoleCategory}
                    onChange={(e) => setCustomRoleCategory(e.target.value as Role['category'])}
                    aria-label="Category"
                    role="combobox"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="combat">Combat</option>
                    <option value="support">Support</option>
                    <option value="logistics">Logistics</option>
                    <option value="vehicle">Vehicle</option>
                  </select>

                  {/* Scope Selection */}
                  <fieldset className="border border-slate-600 rounded p-3 bg-slate-800/50">
                    <legend className="text-xs text-slate-400 px-2 font-medium">Save to:</legend>
                    <div className="space-y-2">
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                          type="radio"
                          name="saveScope"
                          value="local"
                          checked={customRoleSaveScope === 'local'}
                          onChange={() => setCustomRoleSaveScope('local')}
                          aria-label="This operation only"
                          className="mt-0.5 w-4 h-4 text-blue-500 bg-slate-700 border-slate-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <span className="text-sm text-white group-hover:text-blue-400">This operation only</span>
                          <p className="text-xs text-slate-400 mt-0.5">Temporary - won't save to your profile</p>
                        </div>
                      </label>
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                          type="radio"
                          name="saveScope"
                          value="profile"
                          checked={customRoleSaveScope === 'profile'}
                          onChange={() => setCustomRoleSaveScope('profile')}
                          aria-label="Save for future use"
                          className="mt-0.5 w-4 h-4 text-blue-500 bg-slate-700 border-slate-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <span className="text-sm text-white group-hover:text-blue-400">Save for future use</span>
                          <p className="text-xs text-slate-400 mt-0.5">Reusable across all templates</p>
                        </div>
                      </label>
                    </div>
                  </fieldset>

                  {customRoleErrors.length > 0 && (
                    <div className="text-red-400 text-sm">
                      {customRoleErrors.map((error, i) => (
                        <p key={i}>{error}</p>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowCustomRoleForm(false)
                        setCustomRoleName('')
                        setCustomRoleDescription('')
                        setCustomRoleErrors([])
                        setCustomRoleSaveScope('profile')
                      }}
                      className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm"
                      type="button"
                      aria-label="Cancel custom role creation"
                      data-testid="cancel-custom-role-button"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSaveCustomRole('critical')}
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm"
                      type="button"
                      aria-label="Create"
                      data-testid="create-custom-role-button"
                    >
                      Create & Add
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-300 uppercase mb-3">RECOMMENDED ROLES</h3>
          <div className="space-y-2">
            <AnimatePresence>
              {recommendedRoles.map(role => (
                <motion.div
                  key={`${role.id}-${roleVersion}`}
                  data-testid="role-card"
                  className="flex items-center justify-between p-3 bg-slate-800 border border-slate-600 rounded"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                  layout
                >
                  <div>
                    <span className="text-white font-medium">{getRoleDisplayName(role)}</span>
                    <span data-testid="role-priority" className="ml-2 text-xs px-2 py-0.5 bg-blue-900/30 border border-blue-700/50 rounded text-blue-400">Recommended</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEditRole(role)} aria-label="Edit role" className="px-2 py-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 rounded">
                      Edit
                    </button>
                    <button onClick={() => handleRemoveRole(role)} aria-label="Remove role" className="px-2 py-1 text-xs bg-red-900/20 hover:bg-red-900/30 text-red-400 rounded">
                      Remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="relative mt-2">
            <Combobox value={selectedRole} onChange={(role) => {
              if (role) {
                handleSelectRole(role, 'recommended')
              }
            }}>
              <Combobox.Input
                placeholder="Add recommended role..."
                className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onFocus={() => setActiveCombobox('recommended')}
                onChange={(e) => {
                  setComboboxQuery(e.target.value)
                  if (activeCombobox !== 'recommended') setActiveCombobox('recommended')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setActiveCombobox(null)
                    setShowCustomRoleForm(false)
                  }
                }}
                displayValue={(role: Role | null) => role?.name || comboboxQuery}
                aria-label="Add recommended role"
                aria-autocomplete="list"
              />
              {activeCombobox === 'recommended' && !showCustomRoleForm && (
                <div
                  role="listbox"
                  className="absolute z-10 w-full mt-1 max-h-80 overflow-auto bg-slate-800 border border-slate-600 rounded shadow-xl"
                >
                  {/* Category filters */}
                  <div className="flex gap-2 p-2 border-b border-slate-700">
                    {[
                      { value: null, label: 'All Categories' },
                      { value: 'combat', label: 'Combat' },
                      { value: 'support', label: 'Support' },
                      { value: 'logistics', label: 'Logistics' },
                      { value: 'vehicle', label: 'Vehicle' },
                    ].map((cat) => (
                      <button
                        key={cat.label}
                        onClick={() => setSelectedCategory(cat.value as any)}
                        className={`px-2 py-1 text-xs rounded ${
                          selectedCategory === cat.value
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                        role="button"
                        aria-label={cat.label}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Create custom role option */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setShowCustomRoleForm(true)
                    }}
                    className="w-full px-4 py-3 cursor-pointer bg-blue-900/30 hover:bg-blue-900/50 border-b border-slate-700 text-left"
                  >
                    <span className="text-blue-400 font-medium highlight">+ Create custom role...</span>
                  </button>

                  {/* Role options */}
                  {filteredRoles.map((role) => (
                    <div
                      key={role.id}
                      role="option"
                      onClick={() => handleSelectRole(role, 'recommended')}
                      className="px-4 py-3 cursor-pointer text-slate-200 hover:bg-blue-600 hover:text-white"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className={`flex items-center gap-2 ${!role.isSystemDefault ? 'custom' : ''}`}>
                            {role.icon && <span>{role.icon}</span>}
                            <span className="font-medium">{role.name}</span>
                            {isEphemeralRole(role) && (
                              <span className="badge-temp text-xs px-1.5 py-0.5 bg-orange-600/20 border border-orange-500/30 rounded text-orange-400">
                                TEMP
                              </span>
                            )}
                            {!role.isSystemDefault && !isEphemeralRole(role) && (
                              <span className="text-xs px-1.5 py-0.5 bg-amber-600/20 border border-amber-500/30 rounded text-amber-400">
                                CUSTOM
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-400 mt-1">{role.description}</p>
                        </div>
                        <span className="text-xs text-slate-500">{role.category}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Combobox>

            {/* Inline custom role form */}
            {showCustomRoleForm && activeCombobox === 'recommended' && (
              <div className="mt-2 p-4 bg-slate-700/50 border border-slate-600 rounded">
                <h4 className="text-sm font-bold text-white mb-3">CREATE CUSTOM ROLE</h4>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Role name..."
                    value={customRoleName}
                    onChange={(e) => setCustomRoleName(e.target.value)}
                    aria-label="Role Name"
                    role="textbox"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <textarea
                    placeholder="Description..."
                    value={customRoleDescription}
                    onChange={(e) => setCustomRoleDescription(e.target.value)}
                    aria-label="Description"
                    role="textbox"
                    rows={2}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={customRoleCategory}
                    onChange={(e) => setCustomRoleCategory(e.target.value as Role['category'])}
                    aria-label="Category"
                    role="combobox"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="combat">Combat</option>
                    <option value="support">Support</option>
                    <option value="logistics">Logistics</option>
                    <option value="vehicle">Vehicle</option>
                  </select>

                  {/* Scope Selection */}
                  <fieldset className="border border-slate-600 rounded p-3 bg-slate-800/50">
                    <legend className="text-xs text-slate-400 px-2 font-medium">Save to:</legend>
                    <div className="space-y-2">
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                          type="radio"
                          name="saveScope"
                          value="local"
                          checked={customRoleSaveScope === 'local'}
                          onChange={() => setCustomRoleSaveScope('local')}
                          aria-label="This operation only"
                          className="mt-0.5 w-4 h-4 text-blue-500 bg-slate-700 border-slate-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <span className="text-sm text-white group-hover:text-blue-400">This operation only</span>
                          <p className="text-xs text-slate-400 mt-0.5">Temporary - won't save to your profile</p>
                        </div>
                      </label>
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                          type="radio"
                          name="saveScope"
                          value="profile"
                          checked={customRoleSaveScope === 'profile'}
                          onChange={() => setCustomRoleSaveScope('profile')}
                          aria-label="Save for future use"
                          className="mt-0.5 w-4 h-4 text-blue-500 bg-slate-700 border-slate-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <span className="text-sm text-white group-hover:text-blue-400">Save for future use</span>
                          <p className="text-xs text-slate-400 mt-0.5">Reusable across all templates</p>
                        </div>
                      </label>
                    </div>
                  </fieldset>

                  {customRoleErrors.length > 0 && (
                    <div className="text-red-400 text-sm">
                      {customRoleErrors.map((error, i) => (
                        <p key={i}>{error}</p>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowCustomRoleForm(false)
                        setCustomRoleName('')
                        setCustomRoleDescription('')
                        setCustomRoleErrors([])
                        setCustomRoleSaveScope('profile')
                      }}
                      className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm"
                      type="button"
                      aria-label="Cancel custom role creation"
                      data-testid="cancel-custom-role-button"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSaveCustomRole('recommended')}
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm"
                      type="button"
                      aria-label="Create recommended role"
                      data-testid="create-custom-role-button"
                    >
                      Create & Add
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-300 uppercase mb-3">FILLER ROLES</h3>
          <p className="text-xs text-slate-400 mb-3">Roles to fill remaining squad slots</p>
          <div className="space-y-2">
            <AnimatePresence>
              {fillerRoles.map(role => (
                <motion.div
                  key={`${role.id}-${roleVersion}`}
                  data-testid="role-card"
                  className="flex items-center justify-between p-3 bg-slate-800 border border-slate-600 rounded"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                  layout
                >
                  <div>
                    <span className="text-white font-medium">{getRoleDisplayName(role)}</span>
                    <span data-testid="role-priority" className="ml-2 text-xs px-2 py-0.5 bg-slate-700/50 border border-slate-500 rounded text-slate-400">Filler</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEditRole(role)} aria-label="Edit role" className="px-2 py-1 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 rounded">
                      Edit
                    </button>
                    <button onClick={() => handleRemoveRole(role)} aria-label="Remove role" className="px-2 py-1 text-xs bg-red-900/20 hover:bg-red-900/30 text-red-400 rounded">
                      Remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="relative mt-2">
            <Combobox value={selectedRole} onChange={(role) => {
              if (role) {
                handleSelectRole(role, 'filler')
              }
            }}>
              <Combobox.Input
                placeholder="Add filler role..."
                className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onFocus={() => setActiveCombobox('filler')}
                onChange={(e) => {
                  setComboboxQuery(e.target.value)
                  if (activeCombobox !== 'filler') setActiveCombobox('filler')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setActiveCombobox(null)
                    setShowCustomRoleForm(false)
                  }
                }}
                displayValue={(role: Role | null) => role?.name || comboboxQuery}
                aria-label="Add filler role"
                aria-autocomplete="list"
              />
              {activeCombobox === 'filler' && !showCustomRoleForm && (
                <div
                  role="listbox"
                  className="absolute z-10 w-full mt-1 max-h-80 overflow-auto bg-slate-800 border border-slate-600 rounded shadow-xl"
                >
                  <div className="flex gap-2 p-2 border-b border-slate-700">
                    {[
                      { value: null, label: 'All Categories' },
                      { value: 'combat', label: 'Combat' },
                      { value: 'support', label: 'Support' },
                      { value: 'logistics', label: 'Logistics' },
                      { value: 'vehicle', label: 'Vehicle' },
                    ].map((cat) => (
                      <button
                        key={cat.label}
                        onClick={() => setSelectedCategory(cat.value as any)}
                        className={`px-2 py-1 text-xs rounded ${
                          selectedCategory === cat.value
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        }`}
                        role="button"
                        aria-label={cat.label}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setShowCustomRoleForm(true)
                    }}
                    className="w-full px-4 py-3 cursor-pointer bg-blue-900/30 hover:bg-blue-900/50 border-b border-slate-700 text-left"
                  >
                    <span className="text-blue-400 font-medium highlight">+ Create custom role...</span>
                  </button>

                  {filteredRoles.map((role) => (
                    <div
                      key={role.id}
                      role="option"
                      onClick={() => handleSelectRole(role, 'filler')}
                      className="px-4 py-3 cursor-pointer text-slate-200 hover:bg-blue-600 hover:text-white"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className={`flex items-center gap-2 ${!role.isSystemDefault ? 'custom' : ''}`}>
                            {role.icon && <span>{role.icon}</span>}
                            <span className="font-medium">{role.name}</span>
                            {isEphemeralRole(role) && (
                              <span className="badge-temp text-xs px-1.5 py-0.5 bg-orange-600/20 border border-orange-500/30 rounded text-orange-400">
                                TEMP
                              </span>
                            )}
                            {!role.isSystemDefault && !isEphemeralRole(role) && (
                              <span className="text-xs px-1.5 py-0.5 bg-amber-600/20 border border-amber-500/30 rounded text-amber-400">
                                CUSTOM
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-400 mt-1">{role.description}</p>
                        </div>
                        <span className="text-xs text-slate-500">{role.category}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Combobox>

            {showCustomRoleForm && activeCombobox === 'filler' && (
              <div className="mt-2 p-4 bg-slate-700/50 border border-slate-600 rounded">
                <h4 className="text-sm font-bold text-white mb-3">CREATE CUSTOM ROLE</h4>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Role name..."
                    value={customRoleName}
                    onChange={(e) => setCustomRoleName(e.target.value)}
                    aria-label="Role Name"
                    role="textbox"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <textarea
                    placeholder="Description..."
                    value={customRoleDescription}
                    onChange={(e) => setCustomRoleDescription(e.target.value)}
                    aria-label="Description"
                    role="textbox"
                    rows={2}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={customRoleCategory}
                    onChange={(e) => setCustomRoleCategory(e.target.value as Role['category'])}
                    aria-label="Category"
                    role="combobox"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="combat">Combat</option>
                    <option value="support">Support</option>
                    <option value="logistics">Logistics</option>
                    <option value="vehicle">Vehicle</option>
                  </select>

                  <fieldset className="border border-slate-600 rounded p-3 bg-slate-800/50">
                    <legend className="text-xs text-slate-400 px-2 font-medium">Save to:</legend>
                    <div className="space-y-2">
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                          type="radio"
                          name="saveScope"
                          value="local"
                          checked={customRoleSaveScope === 'local'}
                          onChange={() => setCustomRoleSaveScope('local')}
                          aria-label="This operation only"
                          className="mt-0.5 w-4 h-4 text-blue-500 bg-slate-700 border-slate-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <span className="text-sm text-white group-hover:text-blue-400">This operation only</span>
                          <p className="text-xs text-slate-400 mt-0.5">Temporary - won't save to your profile</p>
                        </div>
                      </label>
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                          type="radio"
                          name="saveScope"
                          value="profile"
                          checked={customRoleSaveScope === 'profile'}
                          onChange={() => setCustomRoleSaveScope('profile')}
                          aria-label="Save for future use"
                          className="mt-0.5 w-4 h-4 text-blue-500 bg-slate-700 border-slate-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <span className="text-sm text-white group-hover:text-blue-400">Save for future use</span>
                          <p className="text-xs text-slate-400 mt-0.5">Reusable across all templates</p>
                        </div>
                      </label>
                    </div>
                  </fieldset>

                  {customRoleErrors.length > 0 && (
                    <div className="text-red-400 text-sm">
                      {customRoleErrors.map((error, i) => (
                        <p key={i}>{error}</p>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowCustomRoleForm(false)
                        setCustomRoleName('')
                        setCustomRoleDescription('')
                        setCustomRoleErrors([])
                        setCustomRoleSaveScope('profile')
                      }}
                      className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm"
                      type="button"
                      aria-label="Cancel custom role creation"
                      data-testid="cancel-custom-role-button"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSaveCustomRole('filler')}
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm"
                      type="button"
                      aria-label="Create filler role"
                      data-testid="create-custom-role-button"
                    >
                      Create & Add
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-bold text-slate-300 uppercase mb-3">RECOMMENDED SIZE</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="min-size" className="block text-sm font-medium text-slate-300 mb-1">Minimum Size</label>
            <input id="min-size" type="text" value={minSize} onChange={e => setMinSize(e.target.value)} aria-label="Minimum Size" className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label htmlFor="optimal-size" className="block text-sm font-medium text-slate-300 mb-1">Optimal Size</label>
            <input
              id="optimal-size"
              type="text"
              value={optimalSize}
              onChange={e => setOptimalSize(e.target.value)}
              aria-label="Optimal Size"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-2">No maximum - Unlimited filler</p>
      </div>

      {errors.length > 0 && (
        <div className="mt-4 p-3 bg-red-900/20 border border-red-700/50 rounded">
          {errors.map((error, idx) => (
            <p key={idx} className="text-red-400 text-sm">{error}</p>
          ))}
        </div>
      )}

      <div className="flex gap-3 mt-6 pt-6 border-t border-slate-700">
        <button onClick={onCancel} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded">Cancel</button>
        <button onClick={() => handleSave(true)} className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded">Save as Draft</button>
        <button onClick={() => handleSave(false)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium">{mode === 'custom' ? 'Publish' : 'Save'}</button>
      </div>
      </div>

      {roleDialogOpen && (
        <div role="dialog" aria-labelledby="role-dialog-title" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 w-full max-w-md">
            <h3 id="role-dialog-title" className="text-xl font-bold text-white mb-4">{roleDialogMode === 'edit' ? 'Edit Role' : 'Add Role'}</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="role-name" className="block text-sm font-medium text-slate-300 mb-1">Role Name</label>
                <input id="role-name" type="text" value={roleDialogName} onChange={e => setRoleDialogName(e.target.value)} aria-label="Role Name" className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>

              <div>
                <label htmlFor="role-description" className="block text-sm font-medium text-slate-300 mb-1">Role Description</label>
                <textarea
                  id="role-description"
                  value={roleDialogDescription}
                  onChange={e => setRoleDialogDescription(e.target.value)}
                  aria-label="Role Description"
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="role-category" className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                <select
                  id="role-category"
                  value={roleDialogCategory}
                  onChange={e => setRoleDialogCategory(e.target.value as Role['category'])}
                  aria-label="Category"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="combat">Combat</option>
                  <option value="support">Support</option>
                  <option value="logistics">Logistics</option>
                  <option value="vehicle">Vehicle</option>
                </select>
              </div>

              <div>
                <label htmlFor="role-priority" className="block text-sm font-medium text-slate-300 mb-1">Priority</label>
                <select
                  id="role-priority"
                  value={roleDialogPriority}
                  onChange={e => setRoleDialogPriority(e.target.value as 'critical' | 'recommended' | 'filler')}
                  aria-label="Priority"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="critical">Critical Roles</option>
                  <option value="recommended">Recommended Roles</option>
                  <option value="filler">Filler Roles</option>
                </select>
              </div>

              <div className="flex gap-2 pt-4">
                <button onClick={() => setRoleDialogOpen(false)} className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded">Cancel</button>
                <button onClick={handleSaveRole} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium">Save Role</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteDialogOpen && (
        <div role="alertdialog">
          <p>Are you sure you want to remove this role?</p>
          <button onClick={() => setDeleteDialogOpen(false)}>Cancel</button>
          <button onClick={confirmRemoveRole}>Confirm</button>
        </div>
      )}

      {templateDeleteDialogOpen && (
        <div role="alertdialog" className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
            <p className="text-white mb-4">Are you sure you want to delete this template?</p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setTemplateDeleteDialogOpen(false)}
                className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteTemplate}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
