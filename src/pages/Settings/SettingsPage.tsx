import React, { useState } from 'react'
import {
  User,
  Bell,
  Globe,
  Moon,
  Shield,
  Download,
  Trash2,
  Key,
  Mail,
  Smartphone,
  Palette,
  Volume2,
  Eye,
  Save,
  RotateCcw,
  CheckCircle
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import toast from 'react-hot-toast'
import { cn } from '@/utils/cn'

// Composants UI locaux
const Card: React.FC<{ 
  children: React.ReactNode; 
  className?: string;
}> = ({ children, className }) => (
  <div className={`bg-white rounded-lg border border-gray-200 shadow-sm ${className || ''}`}>
    {children}
  </div>
)

const CardHeader: React.FC<{ 
  title: string; 
  description?: string;
}> = ({ title, description }) => (
  <div className="p-6 border-b border-gray-200">
    <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
    {description && (
      <p className="text-gray-600 mt-1">{description}</p>
    )}
  </div>
)

const CardContent: React.FC<{ 
  children: React.ReactNode; 
  className?: string;
}> = ({ children, className }) => (
  <div className={`p-6 ${className || ''}`}>
    {children}
  </div>
)

interface InputProps {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  icon?: React.ElementType;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
}

const Input: React.FC<InputProps> = ({ 
  label, 
  value, 
  onChange, 
  type = 'text', 
  icon: Icon,
  disabled = false,
  error,
  placeholder
}) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Icon className="h-5 w-5" />
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className={cn(
            'w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-colors',
            Icon ? 'pl-10' : '',
            error ? 'border-danger focus:ring-danger' : 'border-gray-300',
            disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
          )}
        />
      </div>
      {error && (
        <p className="text-sm text-danger">{error}</p>
      )}
    </div>
  )
}

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const Switch: React.FC<SwitchProps> = ({ checked, onChange }) => {
  return (
    <button
      type="button"
      className={cn(
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
        checked ? 'bg-primary' : 'bg-gray-200'
      )}
      onClick={() => onChange(!checked)}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
          checked ? 'translate-x-6' : 'translate-x-1'
        )}
      />
    </button>
  )
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  icon?: React.ElementType;
}

const Select: React.FC<SelectProps> = ({ 
  label, 
  value, 
  onChange, 
  options, 
  icon: Icon 
}) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Icon className="h-5 w-5" />
          </div>
        )}
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            'w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-white appearance-none',
            Icon ? 'pl-10' : ''
          )}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  )
}

const SettingsPage: React.FC = () => {
  const { user, updateProfile } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    language: user?.preferences?.language || 'fr',
    theme: user?.preferences?.theme || 'light',
    notifications: user?.preferences?.notifications ?? true,
    emailNotifications: true,
    pushNotifications: true,
    soundEnabled: true,
    autoSave: true,
    fontSize: 16,
    contrast: 'normal',
    publicProfile: true,
    shareActivity: true,
    communications: true
  })

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSaveProfile = async () => {
    setLoading(true)
    try {
      await updateProfile({
        displayName: formData.displayName,
        preferences: {
          language: formData.language,
          theme: formData.theme,
          notifications: formData.notifications
        }
      })
      toast.success('Profil mis à jour avec succès')
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    } finally {
      setLoading(false)
    }
  }

  const handleExportData = () => {
    toast.success('Export démarré. Vous recevrez un email sous peu.')
  }

  const handleDeleteAccount = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.')) {
      toast.success('Demande de suppression envoyée')
    }
  }

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Apparence', icon: Palette },
    { id: 'privacy', label: 'Confidentialité', icon: Shield },
    { id: 'account', label: 'Compte', icon: Key }
  ]

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="heading-1 text-gray-900 mb-2">Paramètres</h1>
      <p className="text-gray-600 mb-8">Gérez vos préférences et paramètres de compte</p>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors',
                      activeTab === tab.id
                        ? 'bg-primary text-white'
                        : 'hover:bg-gray-100'
                    )}
                  >
                    <tab.icon className="h-5 w-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <div className="font-bold">{user?.displayName}</div>
                    <div className="text-sm text-gray-600">{user?.email}</div>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  Membre depuis {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : 'récemment'}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && (
            <Card>
              <CardHeader
                title="Profil personnel"
                description="Gérez vos informations personnelles"
              />
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Input
                    label="Nom complet"
                    value={formData.displayName}
                    onChange={(e) => handleInputChange('displayName', e.target.value)}
                    icon={User}
                  />
                  <Input
                    label="Email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    type="email"
                    icon={Mail}
                    disabled
                  />
                  <Select
                    label="Langue"
                    value={formData.language}
                    onChange={(value) => handleInputChange('language', value)}
                    options={[
                      { value: 'fr', label: 'Français' },
                      { value: 'en', label: 'English' }
                    ]}
                    icon={Globe}
                  />
                  <Select
                    label="Thème par défaut"
                    value={formData.theme}
                    onChange={(value) => handleInputChange('theme', value)}
                    options={[
                      { value: 'light', label: 'Clair' },
                      { value: 'dark', label: 'Sombre' },
                      { value: 'system', label: 'Système' }
                    ]}
                    icon={Moon}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium">Compte vérifié</div>
                    <div className="text-sm text-gray-600">
                      {user?.emailVerified ? 'Email vérifié' : 'Email non vérifié'}
                    </div>
                  </div>
                  {user?.emailVerified ? (
                    <CheckCircle className="h-6 w-6 text-success" />
                  ) : (
                    <Button variant="outline" size="sm">
                      Vérifier
                    </Button>
                  )}
                </div>

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setFormData({
                    ...formData,
                    displayName: user?.displayName || '',
                    language: user?.preferences?.language || 'fr',
                    theme: user?.preferences?.theme || 'light'
                  })}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Réinitialiser
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleSaveProfile}
                    loading={loading}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Enregistrer
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <CardHeader
                title="Notifications"
                description="Contrôlez vos préférences de notification"
              />
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Bell className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-medium">Notifications générales</div>
                        <div className="text-sm text-gray-600">
                          Alertes importantes et mises à jour
                        </div>
                      </div>
                    </div>
                    <Switch
                      checked={formData.notifications}
                      onChange={(checked) => handleInputChange('notifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-medium">Notifications par email</div>
                        <div className="text-sm text-gray-600">
                          Recevez des emails hebdomadaires
                        </div>
                      </div>
                    </div>
                    <Switch
                      checked={formData.emailNotifications}
                      onChange={(checked) => handleInputChange('emailNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-medium">Notifications push</div>
                        <div className="text-sm text-gray-600">
                          Alertes sur votre appareil
                        </div>
                      </div>
                    </div>
                    <Switch
                      checked={formData.pushNotifications}
                      onChange={(checked) => handleInputChange('pushNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Volume2 className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-medium">Sons</div>
                        <div className="text-sm text-gray-600">
                          Effets sonores dans l'application
                        </div>
                      </div>
                    </div>
                    <Switch
                      checked={formData.soundEnabled}
                      onChange={(checked) => handleInputChange('soundEnabled', checked)}
                    />
                  </div>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-900 mb-2">
                    💡 Conseil
                  </h4>
                  <p className="text-sm text-blue-800">
                    Activez les notifications pour ne rien manquer de vos progrès et des nouveaux contenus.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'appearance' && (
            <Card>
              <CardHeader
                title="Apparence"
                description="Personnalisez l'interface selon vos préférences"
              />
              <CardContent className="space-y-8">
                {/* Theme Preview */}
                <div>
                  <h4 className="font-medium mb-4">Aperçu des thèmes</h4>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'light', label: 'Clair', bg: 'bg-white', border: 'border-gray-300' },
                      { id: 'dark', label: 'Sombre', bg: 'bg-gray-900', border: 'border-gray-700' },
                      { id: 'sepia', label: 'Sépia', bg: 'bg-amber-50', border: 'border-amber-200' }
                    ].map((themeOption) => (
                      <button
                        key={themeOption.id}
                        onClick={() => handleInputChange('theme', themeOption.id)}
                        className={cn(
                          'p-4 rounded-xl border-2 transition-all',
                          themeOption.bg,
                          themeOption.border,
                          formData.theme === themeOption.id && 'ring-2 ring-primary ring-offset-2'
                        )}
                      >
                        <div className="space-y-2">
                          <div className="h-2 bg-gray-300 rounded"></div>
                          <div className="h-2 bg-gray-300 rounded w-3/4"></div>
                          <div className="h-2 bg-gray-300 rounded w-1/2"></div>
                        </div>
                        <div className="mt-4 text-center font-medium">
                          {themeOption.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size */}
                <div>
                  <h4 className="font-medium mb-4">Taille de la police</h4>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">Petit</span>
                    <input
                      type="range"
                      min="12"
                      max="24"
                      step="1"
                      value={formData.fontSize}
                      onChange={(e) => handleInputChange('fontSize', parseInt(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm text-gray-600">Grand</span>
                    <span className="w-12 text-center font-bold">{formData.fontSize}px</span>
                  </div>
                  <div className="mt-4 p-4 border rounded-lg" style={{ fontSize: `${formData.fontSize}px` }}>
                    Exemple de texte avec la taille sélectionnée. Ceci est un aperçu de l'apparence.
                  </div>
                </div>

                {/* Contrast */}
                <div>
                  <h4 className="font-medium mb-4">Contraste</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { id: 'normal', label: 'Normal', bg: 'bg-white', text: 'text-gray-900' },
                      { id: 'high', label: 'Élevé', bg: 'bg-black', text: 'text-white' },
                      { id: 'blue', label: 'Bleu', bg: 'bg-blue-900', text: 'text-white' },
                      { id: 'yellow', label: 'Jaune', bg: 'bg-yellow-50', text: 'text-gray-900' }
                    ].map((contrast) => (
                      <button
                        key={contrast.id}
                        onClick={() => handleInputChange('contrast', contrast.id)}
                        className={cn(
                          'p-4 rounded-lg border',
                          contrast.bg,
                          contrast.text,
                          formData.contrast === contrast.id && 'ring-2 ring-primary ring-offset-2'
                        )}
                      >
                        <div className="text-center font-medium">
                          {contrast.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Auto-save */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Save className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">Sauvegarde automatique</div>
                      <div className="text-sm text-gray-600">
                        Sauvegarde automatique de votre progression
                      </div>
                    </div>
                  </div>
                  <Switch
                    checked={formData.autoSave}
                    onChange={(checked) => handleInputChange('autoSave', checked)}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'privacy' && (
            <Card>
              <CardHeader
                title="Confidentialité"
                description="Gérez vos paramètres de confidentialité"
              />
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Eye className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-medium">Profil public</div>
                        <div className="text-sm text-gray-600">
                          Rendre votre profil visible dans les classements
                        </div>
                      </div>
                    </div>
                    <Switch 
                      checked={formData.publicProfile}
                      onChange={(checked) => handleInputChange('publicProfile', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Globe className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-medium">Partage d'activité</div>
                        <div className="text-sm text-gray-600">
                          Partager vos progrès avec la communauté
                        </div>
                      </div>
                    </div>
                    <Switch 
                      checked={formData.shareActivity}
                      onChange={(checked) => handleInputChange('shareActivity', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-primary" />
                      <div>
                        <div className="font-medium">Communications</div>
                        <div className="text-sm text-gray-600">
                          Recevoir des offres et des actualités
                        </div>
                      </div>
                    </div>
                    <Switch 
                      checked={formData.communications}
                      onChange={(checked) => handleInputChange('communications', checked)}
                    />
                  </div>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-900 mb-2">
                    🔒 Vos données sont sécurisées
                  </h4>
                  <p className="text-sm text-blue-800 mb-3">
                    Nous protégeons vos informations personnelles et ne partageons jamais vos données sans votre consentement.
                  </p>
                  <Button variant="outline" size="sm">
                    Voir notre politique de confidentialité
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'account' && (
            <div className="space-y-6">
              {/* Change Password */}
              <Card>
                <CardHeader
                  title="Changer le mot de passe"
                  description="Mettez à jour votre mot de passe"
                />
                <CardContent className="space-y-4">
                  <Input
                    label="Mot de passe actuel"
                    type="password"
                    value={formData.currentPassword}
                    onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                    icon={Key}
                  />
                  <Input
                    label="Nouveau mot de passe"
                    type="password"
                    value={formData.newPassword}
                    onChange={(e) => handleInputChange('newPassword', e.target.value)}
                    icon={Key}
                  />
                  <Input
                    label="Confirmer le mot de passe"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    icon={Key}
                    error={
                      formData.newPassword &&
                      formData.confirmPassword &&
                      formData.newPassword !== formData.confirmPassword
                        ? 'Les mots de passe ne correspondent pas'
                        : undefined
                    }
                  />
                  <Button variant="primary" className="w-full">
                    Mettre à jour le mot de passe
                  </Button>
                </CardContent>
              </Card>

              {/* Export Data */}
              <Card>
                <CardHeader
                  title="Export des données"
                  description="Téléchargez toutes vos données"
                />
                <CardContent>
                  <p className="text-gray-600 mb-4">
                    Vous pouvez télécharger une copie de toutes vos données personnelles, y compris vos progrès, vos scores et vos paramètres.
                  </p>
                  <Button variant="outline" onClick={handleExportData}>
                    <Download className="h-4 w-4 mr-2" />
                    Exporter mes données
                  </Button>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-danger/20">
                <CardHeader
                  title="Zone dangereuse"
                  description="Actions irréversibles"
                />
                <CardContent className="space-y-4">
                  <div className="p-4 bg-danger/5 border border-danger/20 rounded-lg">
                    <h4 className="font-semibold text-danger mb-2">
                      Supprimer le compte
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Cette action supprimera définitivement votre compte et toutes vos données. Cette action est irréversible.
                    </p>
                    <Button variant="danger" onClick={handleDeleteAccount}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Supprimer mon compte
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SettingsPage