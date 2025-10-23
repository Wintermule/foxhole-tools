'use client'

import { useState, useEffect } from 'react'
import { RoleLibraryService, Role } from '@/lib/services/role-library-service'

export default function RolesSettingsPage() {
  const [customRoles, setCustomRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<Role['category'] | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [editingRole, setEditingRole] = useState<Role | null>(null)
  const [deleteConfirmRole, setDeleteConfirmRole] = useState<Role | null>(null)
  const [creatingRole, setCreatingRole] = useState(false)
  const [newRole, setNewRole] = useState<Partial<Role>>({
    name: '',
    description: '',
    category: 'combat',
  })

  const roleLibraryService = new RoleLibraryService({
    tenantId: 'demo-regiment',
    userId: 'demo-user',
  })

  useEffect(() => {
    const loadRoles = () => {
      roleLibraryService.getAll().then(roles => {
        const custom = roles.filter(r => !r.isSystemDefault)
        setCustomRoles(custom)
        setLoading(false)
      })
    }

    loadRoles()

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'foxhole_custom_roles') {
        roleLibraryService.refreshFromStorage()
        loadRoles()
      }
    }

    const handleRolesChanged = () => {
      roleLibraryService.refreshFromStorage()
      loadRoles()
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('rolesChanged', handleRolesChanged)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('rolesChanged', handleRolesChanged)
    }
  }, [])

  const filteredRoles = customRoles.filter(role => {
    const matchesCategory = !selectedCategory || role.category === selectedCategory
    const matchesSearch = !searchQuery ||
      role.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      role.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleDelete = async (roleId: string) => {
    await roleLibraryService.delete(roleId)
    setCustomRoles(prev => prev.filter(r => r.id !== roleId))
    setDeleteConfirmRole(null)
  }

  const handleUpdate = async (roleId: string, updates: Partial<Role>) => {
    const updated = await roleLibraryService.update(roleId, updates)
    setCustomRoles(prev => prev.map(r => r.id === roleId ? updated : r))
    setEditingRole(null)
  }

  const handleCreate = async () => {
    if (!newRole.name || !newRole.description || !newRole.category) {
      alert('Please fill in all fields')
      return
    }

    const created = await roleLibraryService.create({
      name: newRole.name,
      description: newRole.description,
      category: newRole.category,
      isSystemDefault: false,
    })

    setCustomRoles(prev => [...prev, created])
    setCreatingRole(false)
    setNewRole({ name: '', description: '', category: 'combat' })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 p-6">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Custom Roles</h1>
            <p className="text-slate-400">Manage your saved custom roles</p>
          </div>
          <button
            onClick={() => setCreatingRole(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
          >
            + Create Role
          </button>
        </div>

        <div className="mb-6 flex gap-4">
          <input
            type="text"
            placeholder="Search roles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 bg-slate-800 border border-slate-600 rounded text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-3 py-2 rounded text-sm ${!selectedCategory ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedCategory('combat')}
              className={`px-3 py-2 rounded text-sm ${selectedCategory === 'combat' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
            >
              Combat
            </button>
            <button
              onClick={() => setSelectedCategory('support')}
              className={`px-3 py-2 rounded text-sm ${selectedCategory === 'support' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
            >
              Support
            </button>
            <button
              onClick={() => setSelectedCategory('logistics')}
              className={`px-3 py-2 rounded text-sm ${selectedCategory === 'logistics' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
            >
              Logistics
            </button>
            <button
              onClick={() => setSelectedCategory('vehicle')}
              className={`px-3 py-2 rounded text-sm ${selectedCategory === 'vehicle' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
            >
              Vehicle
            </button>
          </div>
        </div>

        {filteredRoles.length === 0 ? (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-12 text-center">
            <div className="text-slate-400 mb-2">No custom roles found</div>
            <p className="text-slate-500 text-sm">Create custom roles when building operation templates</p>
          </div>
        ) : (
          <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-900/50 border-b border-slate-700">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-300">Role Name</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-300">Description</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-300">Category</th>
                  <th className="text-right px-4 py-3 text-sm font-medium text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRoles.map((role) => (
                  <tr key={role.id} className="border-b border-slate-700 hover:bg-slate-700/30">
                    <td className="px-4 py-3 text-white font-medium">{role.name}</td>
                    <td className="px-4 py-3 text-slate-300 text-sm">{role.description}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block px-2 py-1 text-xs rounded bg-slate-700 text-slate-300">
                        {role.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setEditingRole(role)}
                        className="px-3 py-1 text-sm text-blue-400 hover:text-blue-300 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteConfirmRole(role)}
                        className="px-3 py-1 text-sm text-red-400 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {deleteConfirmRole && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 max-w-md">
              <h3 className="text-xl font-bold text-white mb-4">Delete Role?</h3>
              <p className="text-slate-300 mb-6">
                Are you sure you want to delete "{deleteConfirmRole.name}"? This action cannot be undone.
              </p>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => setDeleteConfirmRole(null)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmRole.id!)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {editingRole && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 max-w-2xl w-full">
              <h3 className="text-xl font-bold text-white mb-4">Edit Role</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Role Name</label>
                  <input
                    type="text"
                    value={editingRole.name}
                    onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                  <textarea
                    value={editingRole.description}
                    onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                  <select
                    value={editingRole.category}
                    onChange={(e) => setEditingRole({ ...editingRole, category: e.target.value as Role['category'] })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="combat">Combat</option>
                    <option value="support">Support</option>
                    <option value="logistics">Logistics</option>
                    <option value="vehicle">Vehicle</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 justify-end mt-6">
                <button
                  onClick={() => setEditingRole(null)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdate(editingRole.id!, {
                    name: editingRole.name,
                    description: editingRole.description,
                    category: editingRole.category,
                  })}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {creatingRole && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 max-w-2xl w-full">
              <h3 className="text-xl font-bold text-white mb-4">Create New Role</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Role Name</label>
                  <input
                    type="text"
                    value={newRole.name || ''}
                    onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Sniper"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                  <textarea
                    value={newRole.description || ''}
                    onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Long-range precision shooter"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                  <select
                    value={newRole.category || 'combat'}
                    onChange={(e) => setNewRole({ ...newRole, category: e.target.value as Role['category'] })}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="combat">Combat</option>
                    <option value="support">Support</option>
                    <option value="logistics">Logistics</option>
                    <option value="vehicle">Vehicle</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 justify-end mt-6">
                <button
                  onClick={() => {
                    setCreatingRole(false)
                    setNewRole({ name: '', description: '', category: 'combat' })
                  }}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
                >
                  Create Role
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
