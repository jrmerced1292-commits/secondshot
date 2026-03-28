'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { usePortfolio, useUpdateProfile } from '@/hooks/use-profile';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { FileUpload } from '@/components/ui/file-upload';
import { AccountType } from '@/types';
import { uploadFile } from '@/lib/mock-storage';
import { addPortfolioItem, removePortfolioItem } from '@/lib/mock-db';
import { SPECIALTIES, MAX_PHOTOS, MAX_VIDEOS, ACCEPTED_IMAGE_TYPES, ACCEPTED_VIDEO_TYPES } from '@/lib/constants';

export default function EditProfilePage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const { update, loading: saving } = useUpdateProfile();
  const { items: portfolio, refresh: refreshPortfolio } = usePortfolio(user?.id);
  const toast = useToast();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [specialty, setSpecialty] = useState(user?.specialty ?? '');
  const [equipment, setEquipment] = useState(user?.equipment ?? '');
  const [uploading, setUploading] = useState(false);

  const isShooter = user?.accountType === AccountType.SHOOTER;
  const photoCount = portfolio.filter((p) => p.type === 'photo').length;
  const videoCount = portfolio.filter((p) => p.type === 'video').length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    await update(user.id, {
      fullName,
      bio: bio || null,
      location: location || null,
      specialty: (specialty as 'photo' | 'video' | 'both') || null,
      equipment: equipment || null,
    });
    refreshUser();
    toast.success('Profile updated');
    router.push('/profile');
  };

  const handlePhotoUpload = useCallback(
    async (files: File[]) => {
      if (!user) return;
      setUploading(true);
      for (const file of files) {
        const url = await uploadFile(file);
        addPortfolioItem({
          userId: user.id,
          type: 'photo',
          url,
          thumbnailUrl: null,
          caption: file.name.replace(/\.[^/.]+$/, ''),
          sortOrder: portfolio.length,
        });
      }
      refreshPortfolio();
      setUploading(false);
      toast.success(`${files.length} photo(s) uploaded`);
    },
    [user, portfolio.length, refreshPortfolio, toast]
  );

  const handleVideoUpload = useCallback(
    async (files: File[]) => {
      if (!user) return;
      setUploading(true);
      for (const file of files) {
        const url = await uploadFile(file);
        addPortfolioItem({
          userId: user.id,
          type: 'video',
          url,
          thumbnailUrl: null,
          caption: file.name.replace(/\.[^/.]+$/, ''),
          sortOrder: portfolio.length,
        });
      }
      refreshPortfolio();
      setUploading(false);
      toast.success(`${files.length} video(s) uploaded`);
    },
    [user, portfolio.length, refreshPortfolio, toast]
  );

  const handleRemoveItem = (id: string) => {
    removePortfolioItem(id);
    refreshPortfolio();
    toast.info('Item removed');
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {isShooter ? 'Complete your profile to start applying for jobs' : 'Update your profile information'}
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <Textarea label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell clients about yourself..." rows={4} />
        <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, State" />

        {isShooter && (
          <>
            <Select
              label="Specialty"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              options={SPECIALTIES.map((s) => ({ value: s.value, label: s.label }))}
              placeholder="Select your specialty"
            />
            <Textarea
              label="Equipment"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              placeholder="List your camera bodies, lenses, lighting, etc."
              rows={3}
            />
          </>
        )}

        <Button type="submit" loading={saving} size="lg">
          Save Profile
        </Button>
      </form>

      {isShooter && (
        <div className="space-y-6 border-t border-border pt-8">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Portfolio</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Upload up to {MAX_PHOTOS} photos and {MAX_VIDEOS} videos. Your portfolio is how clients evaluate your work.
            </p>
          </div>

          <FileUpload
            label="Photos"
            accept={ACCEPTED_IMAGE_TYPES.join(',')}
            maxFiles={MAX_PHOTOS}
            currentCount={photoCount}
            onFiles={handlePhotoUpload}
            hint="JPEG, PNG, or WebP"
          />

          <FileUpload
            label="Videos"
            accept={ACCEPTED_VIDEO_TYPES.join(',')}
            maxFiles={MAX_VIDEOS}
            currentCount={videoCount}
            onFiles={handleVideoUpload}
            hint="MP4, MOV, or WebM"
          />

          {uploading && <p className="text-sm text-muted-foreground">Uploading...</p>}

          {portfolio.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-3">
                Uploaded ({portfolio.length} items)
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {portfolio.map((item) => (
                  <div key={item.id} className="relative group aspect-square rounded-lg overflow-hidden bg-muted">
                    {item.type === 'photo' ? (
                      <img src={item.url} alt={item.caption || ''} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    )}
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M9 3L3 9M3 3l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </button>
                    <div className="absolute top-1 left-1">
                      <span className="text-[10px] bg-black/60 text-white px-1.5 py-0.5 rounded">
                        {item.type}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
