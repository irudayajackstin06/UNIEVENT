import { useState } from 'react';
import { User, Bell, Lock, Palette, Globe, Save } from 'lucide-react';

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  weeklyDigest: boolean;
  productUpdates: boolean;
}

interface PrivacySettings {
  profileVisibility: string;
  showEmail: boolean;
  showLocation: boolean;
}

export default function Setting() {
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [profileData, setProfileData] = useState({
    fullName: 'Irudaya Jackstin',
    email: 'jackstinirudaya56@gmail.com',
    bio: 'I am a Frontend developer with a passion for creating intuitive and dynamic user experiences.',
    location: 'India',
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: false,
    weeklyDigest: true,
    productUpdates: false,
  });

  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    profileVisibility: 'public',
    showEmail: false,
    showLocation: true,
  });

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    setIsSaving(false);
    setSaveSuccess(true);

    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy & Security', icon: Lock },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'language', label: 'Language & Region', icon: Globe },
  ];

  const notificationSettingsList = [
    { id: 'emailNotifications' as keyof NotificationSettings, label: 'Email Notifications', description: 'Receive notifications via email' },
    { id: 'pushNotifications' as keyof NotificationSettings, label: 'Push Notifications', description: 'Receive push notifications on your device' },
    { id: 'weeklyDigest' as keyof NotificationSettings, label: 'Weekly Digest', description: 'Get a weekly summary of your activity' },
    { id: 'productUpdates' as keyof NotificationSettings, label: 'Product Updates', description: 'Stay informed about new features and updates' },
  ];

  const privacySettingsList = [
    { id: 'showEmail' as keyof PrivacySettings, label: 'Show Email on Profile', description: 'Display your email address on your public profile' },
    { id: 'showLocation' as keyof PrivacySettings, label: 'Show Location', description: 'Display your location on your profile' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Settings</h1>
          <p className="text-slate-600">Manage your account settings and preferences</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex-shrink-0">
            <nav className="bg-white rounded-xl shadow-sm border border-slate-200 p-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-slate-900 text-white shadow-md'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">Profile Information</h2>
                  </div>

                  <div className="flex items-center gap-6 pb-6 border-b border-slate-200">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-white text-3xl font-bold">
                      JD
                    </div>
                    <div>
                      <button className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors duration-200 font-medium">
                        Change Photo
                      </button>
                      <p className="text-sm text-slate-500 mt-2">JPG, PNG or GIF. Max size 5MB.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                      <input
                        type="text"
                        value={profileData.fullName}
                        onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all duration-200"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Bio</label>
                      <textarea
                        value={profileData.bio}
                        onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                        rows={4}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all duration-200 resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Location</label>
                      <input
                        type="text"
                        value={profileData.location}
                        onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Notification Preferences</h2>
                    <p className="text-slate-600">Manage how you receive notifications</p>
                  </div>

                  <div className="space-y-4 pt-4">
                    {[
                      { id: 'emailNotifications', label: 'Email Notifications', description: 'Receive notifications via email' },
                      { id: 'pushNotifications', label: 'Push Notifications', description: 'Receive push notifications on your device' },
                      { id: 'weeklyDigest', label: 'Weekly Digest', description: 'Get a weekly summary of your activity' },
                      { id: 'productUpdates', label: 'Product Updates', description: 'Stay informed about new features and updates' },
                    ].map((setting) => (
                      <div key={setting.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors duration-200">
                        <div>
                          <h3 className="font-semibold text-slate-900">{setting.label}</h3>
                          <p className="text-sm text-slate-600">{setting.description}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={notificationSettings[setting.id as keyof NotificationSettings]}
                            onChange={(e) => setNotificationSettings({
                              ...notificationSettings,
                              [setting.id]: e.target.checked
                            })}
                            className="sr-only peer"
                          />
                          <div className="w-14 h-7 bg-slate-300 peer-focus:ring-2 peer-focus:ring-slate-900 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-slate-900"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Privacy Tab */}
              {activeTab === 'privacy' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Privacy & Security</h2>
                    <p className="text-slate-600">Control your privacy settings and security options</p>
                  </div>

                  <div className="space-y-6 pt-4">
                    <div className="p-4 border border-slate-200 rounded-lg">
                      <h3 className="font-semibold text-slate-900 mb-3">Profile Visibility</h3>
                      <div className="space-y-2">
                        {['public', 'friends', 'private'].map((option) => (
                          <label key={option} className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="radio"
                              name="profileVisibility"
                              value={option}
                              checked={privacySettings.profileVisibility === option}
                              onChange={(e) => setPrivacySettings({ ...privacySettings, profileVisibility: e.target.value })}
                              className="w-4 h-4 text-slate-900 focus:ring-slate-900"
                            />
                            <span className="text-slate-700 capitalize">{option}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      {[
                        { id: 'showEmail', label: 'Show Email on Profile', description: 'Display your email address on your public profile' },
                        { id: 'showLocation', label: 'Show Location', description: 'Display your location on your profile' },
                      ].map((setting) => (
                        <div key={setting.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:border-slate-300 transition-colors duration-200">
                          <div>
                            <h3 className="font-semibold text-slate-900">{setting.label}</h3>
                            <p className="text-sm text-slate-600">{setting.description}</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                             checked={!!privacySettings[setting.id as keyof PrivacySettings] as boolean}
                              onChange={(e) => setPrivacySettings({
                                ...privacySettings,
                                [setting.id]: e.target.checked
                              })}
                              className="sr-only peer"
                            />
                            <div className="w-14 h-7 bg-slate-300 peer-focus:ring-2 peer-focus:ring-slate-900 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-slate-900"></div>
                          </label>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                      <h3 className="font-semibold text-slate-900 mb-3">Change Password</h3>
                      <button className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors duration-200 font-medium">
                        Update Password
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Appearance Tab */}
              {activeTab === 'appearance' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Appearance</h2>
                    <p className="text-slate-600">Customize how the interface looks</p>
                  </div>

                  <div className="space-y-4 pt-4">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-3">Theme</h3>
                      <div className="grid grid-cols-3 gap-4">
                        {['Light', 'Dark', 'System'].map((theme) => (
                          <button
                            key={theme}
                            className="p-4 border-2 border-slate-300 rounded-lg hover:border-slate-900 transition-colors duration-200"
                          >
                            <div className={`w-full h-24 rounded-lg mb-3 ${
                              theme === 'Light' ? 'bg-white border border-slate-200' :
                              theme === 'Dark' ? 'bg-slate-900' :
                              'bg-gradient-to-br from-white to-slate-900'
                            }`}></div>
                            <span className="font-medium text-slate-900">{theme}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900 mb-3">Font Size</h3>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-slate-600">Small</span>
                        <input
                          type="range"
                          min="12"
                          max="20"
                          defaultValue="16"
                          className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <span className="text-sm text-slate-600">Large</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Language Tab */}
              {activeTab === 'language' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Language & Region</h2>
                    <p className="text-slate-600">Set your language and regional preferences</p>
                  </div>

                  <div className="space-y-4 pt-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Language</label>
                      <select className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all duration-200">
                        <option>English (US)</option>
                        <option>Español</option>
                        <option>Français</option>
                        <option>Deutsch</option>
                        <option>日本語</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Time Zone</label>
                      <select className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all duration-200">
                        <option>Pacific Time (PT)</option>
                        <option>Mountain Time (MT)</option>
                        <option>Central Time (CT)</option>
                        <option>Eastern Time (ET)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Date Format</label>
                      <select className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent transition-all duration-200">
                        <option>MM/DD/YYYY</option>
                        <option>DD/MM/YYYY</option>
                        <option>YYYY-MM-DD</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Save Button */}
              <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between">
                <div>
                  {saveSuccess && (
                    <span className="text-green-600 font-medium">Settings saved successfully!</span>
                  )}
                </div>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  <Save className="w-5 h-5" />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
