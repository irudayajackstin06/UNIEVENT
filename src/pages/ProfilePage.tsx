import React, { useState } from 'react'; 
import { User, Mail, Phone, MapPin, Briefcase, Calendar, Camera, Save, X, CreditCard as Edit2 } from 'lucide-react';

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  jobTitle: string;
  College: string;
  joinDate: string;
}

const ProfilePage: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    name: 'Jackstin',
    email: 'student@campuseventhub.com',
    phone: '+91 1234567890',
    location: 'City, Country',
    bio: 'I am the student of SMVEC,I like Coding in React+Vite and i Have did a sample frontend model.',
    jobTitle: 'student',
    College: 'SMVEC',
    joinDate: 'September 2024'
  });

  const [editedProfile, setEditedProfile] = useState<ProfileData>(profile);

  const handleEdit = () => {
    setEditedProfile(profile);
    setIsEditing(true);
  };

  const handleSave = () => {
    setProfile(editedProfile);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const handleChange = (field: keyof ProfileData, value: string) => {
    setEditedProfile(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="relative h-48 bg-gradient-to-r from-blue-500 to-cyan-500">
            <div className="absolute inset-0 bg-black opacity-10"></div>
          </div>

          <div className="relative px-6 sm:px-8 pb-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-16 sm:-mt-20">
              <div className="flex flex-col sm:flex-row sm:items-end space-y-4 sm:space-y-0 sm:space-x-6">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-400 border-4 border-white shadow-2xl flex items-center justify-center">
                    <User className="w-16 h-16 text-white" strokeWidth={1.5} />
                  </div>
                  <button className="absolute bottom-2 right-2 bg-white rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Camera className="w-4 h-4 text-slate-700" />
                  </button>
                </div>

                <div className="pb-2">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      className="text-3xl font-bold text-slate-900 border-b-2 border-blue-500 focus:outline-none bg-transparent"
                    />
                  ) : (
                    <h1 className="text-3xl font-bold text-slate-900">{profile.name}</h1>
                  )}
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.jobTitle}
                      onChange={(e) => handleChange('jobTitle', e.target.value)}
                      className="text-lg text-slate-600 mt-1 border-b border-slate-300 focus:outline-none focus:border-blue-500 bg-transparent w-full"
                    />
                  ) : (
                    <p className="text-lg text-slate-600 mt-1">{profile.jobTitle}</p>
                  )}
                </div>
              </div>

              <div className="flex space-x-3 mt-4 sm:mt-0 sm:mb-2">
                {!isEditing ? (
                  <button
                    onClick={handleEdit}
                    className="flex items-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition-colors duration-200 font-medium"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleSave}
                      className="flex items-center space-x-2 px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md transition-colors duration-200 font-medium"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center space-x-2 px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg shadow-md transition-colors duration-200 font-medium"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-6">
                <div>
                  <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Contact Information</h2>

                  <div className="space-y-4">
                    <div className="flex items-start space-x-3 group">
                      <div className="mt-1">
                        <Mail className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500 mb-1">Email</p>
                        {isEditing ? (
                          <input
                            type="email"
                            value={editedProfile.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            className="text-slate-900 border-b border-slate-300 focus:outline-none focus:border-blue-500 bg-transparent w-full"
                          />
                        ) : (
                          <p className="text-slate-900">{profile.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 group">
                      <div className="mt-1">
                        <Phone className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500 mb-1">Phone</p>
                        {isEditing ? (
                          <input
                            type="tel"
                            value={editedProfile.phone}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            className="text-slate-900 border-b border-slate-300 focus:outline-none focus:border-blue-500 bg-transparent w-full"
                          />
                        ) : (
                          <p className="text-slate-900">{profile.phone}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 group">
                      <div className="mt-1">
                        <MapPin className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500 mb-1">Location</p>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editedProfile.location}
                            onChange={(e) => handleChange('location', e.target.value)}
                            className="text-slate-900 border-b border-slate-300 focus:outline-none focus:border-blue-500 bg-transparent w-full"
                          />
                        ) : (
                          <p className="text-slate-900">{profile.location}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Professional Details</h2>

                  <div className="space-y-4">
                    <div className="flex items-start space-x-3 group">
                      <div className="mt-1">
                        <Briefcase className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500 mb-1">College</p>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editedProfile.College}
                            onChange={(e) => handleChange('College', e.target.value)}
                            className="text-slate-900 border-b border-slate-300 focus:outline-none focus:border-blue-500 bg-transparent w-full"
                          />
                        ) : (
                          <p className="text-slate-900">{profile.College}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 group">
                      <div className="mt-1">
                        <Calendar className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500 mb-1">Student Since</p>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editedProfile.joinDate}
                            onChange={(e) => handleChange('joinDate', e.target.value)}
                            className="text-slate-900 border-b border-slate-300 focus:outline-none focus:border-blue-500 bg-transparent w-full"
                          />
                        ) : (
                          <p className="text-slate-900">{profile.joinDate}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">About</h2>
              {isEditing ? (
                <textarea
                  value={editedProfile.bio}
                  onChange={(e) => handleChange('bio', e.target.value)}
                  rows={4}
                  className="w-full text-slate-700 leading-relaxed border border-slate-300 rounded-lg p-3 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              ) : (
                <p className="text-slate-700 leading-relaxed">{profile.bio}</p>
              )}
            </div>

            <div className="mt-8 pt-8 border-t border-slate-200">
              <div className="flex flex-wrap gap-2">
                {['React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Python', 'AWS'].map((skill) => (
                  <span
                    key={skill}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-sm font-medium transition-colors duration-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
