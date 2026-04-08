import { useState } from 'react'
import { createProfile, updateProfile } from '../lib/supabase'
import { supabase } from '../lib/supabase'

function Setup({ user, onComplete }) {
  const [displayName, setDisplayName] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const email = user?.email?.address || user?.google?.email
  const walletAddress = user?.wallet?.address || ''

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const uploadAvatar = async () => {
    if (!avatarFile) return null
    const fileExt = avatarFile.name.split('.').pop()
    const fileName = `${email}-${Date.now()}.${fileExt}`

    const { error } = await supabase.storage
      .from('avatars')
      .upload(fileName, avatarFile)

    if (error) return null

    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName)

    return data.publicUrl
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const avatarUrl = await uploadAvatar()

      const profileData = {
        email,
        display_name: displayName,
        wallet_address: walletAddress,
        avatar_url: avatarUrl,
        x_connected: false,
      }

      try {
        await createProfile(profileData)
      } catch {
        await updateProfile(email, profileData)
      }

      onComplete()
    } catch (err) {
      setError('something went wrong. try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="setup-page">
      <div className="setup-inner">
        <div className="setup-logo">SafeSend<span className="dot">.</span></div>
        <h2>set up your profile</h2>
        <p className="setup-sub">how should people know you?</p>

        <form onSubmit={handleSubmit}>
          <div className="avatar-upload">
            <label htmlFor="avatar-input" className="avatar-label">
              {avatarPreview ? (
                <img src={avatarPreview} alt="avatar" className="avatar-img" />
              ) : (
                <div className="avatar-placeholder">
                  {displayName ? displayName[0].toUpperCase() : '?'}
                </div>
              )}
              <div className="avatar-overlay">upload photo</div>
            </label>
            <input
              id="avatar-input"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
            />
          </div>

          <div className="field">
            <label>your name</label>
            <input
              type="text"
              placeholder="shadow"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              maxLength={30}
            />
          </div>

          <div className="field">
            <label>email</label>
            <input
              type="text"
              value={email}
              disabled
              className="disabled"
            />
          </div>

          <div className="field">
            <label>wallet address (auto)</label>
            <input
              type="text"
              value={walletAddress || 'creating wallet...'}
              disabled
              className="disabled"
            />
          </div>

          <div className="x-connect-box">
            <div className="x-connect-info">
              <span className="x-icon">𝕏</span>
              <div>
                <p className="x-title">connect x for verified badge</p>
                <p className="x-sub">get @username and profile picture automatically</p>
              </div>
            </div>
            <button type="button" className="btn-x">
              coming soon
            </button>
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading ? 'saving...' : 'continue →'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Setup