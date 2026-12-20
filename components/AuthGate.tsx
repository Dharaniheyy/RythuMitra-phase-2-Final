import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SPRING_SNAPPY } from '../lib/motion';
import {
  Sprout,
  ArrowRight,
  UserCheck,
  ShieldCheck,
  Building2,
  Tractor,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Language, UserAccount, UserRole } from '../types';
import { UI_TEXT } from '../i18n';
import { api, setAuthToken, setTokenProvider } from '../api/client';
import { auth, signInWithGoogle } from '../lib/firebase';

interface AuthGateProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  users: UserAccount[];
  onSignIn: (user: UserAccount) => void;
  onRegisterUser: (newUser: UserAccount) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  lang,
  onChangeLang,
  users,
  onSignIn,
  onRegisterUser,
}) => {
  const t = UI_TEXT[lang];
  const [showSplash, setShowSplash] = useState(true);
  const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [submitting, setSubmitting] = useState(false);

  // Sign In state
  const [loginIdentifier, setLoginIdentifier] = useState('ramarao');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Sign Up 12-field state
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [streetName, setStreetName] = useState('');
  const [villageOrTown, setVillageOrTown] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('Guntur');
  const [state, setState] = useState('Andhra Pradesh');
  const [pinCode, setPinCode] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 900);
    return () => clearTimeout(timer);
  }, []);

  const handleRoleSwitch = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMsg('');
    const demoUser = users.find((u) => u.role === role);
    if (demoUser) {
      setLoginIdentifier(demoUser.username);
      setLoginPassword('password123');
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      setTokenProvider(null);
      const res = await api.login(loginIdentifier.trim(), loginPassword, selectedRole);
      setAuthToken(res.token);
      onSignIn(res.user);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'te'
          ? 'ఎంచుకున్న పాత్రకు యూజర్‌నేమ్ లేదా పాస్‌వర్డ్ సరిపోలలేదు.'
          : lang === 'hi'
          ? 'चुनी गई भूमिका के लिए यूज़रनेम या पासवर्ड गलत है।'
          : 'Invalid username/email or password for the selected role.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const cred = await signInWithGoogle();
      const idToken = await cred.user.getIdToken();
      setAuthToken(null);
      setTokenProvider(async () => {
        await auth.authStateReady();
        return auth.currentUser ? auth.currentUser.getIdToken() : null;
      });
      const res = await api.loginWithFirebase(idToken, selectedRole);
      onSignIn(res.user);
    } catch (err: unknown) {
      setTokenProvider(null);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === 'te'
          ? 'Google సైన్-ఇన్ విఫలమైంది. దయచేసి మళ్ళీ ప్రయత్నించండి.'
          : lang === 'hi'
          ? 'Google साइन-इन विफल रहा। कृपया पुनः प्रयास करें।'
          : 'Google sign-in failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (
      !fullName.trim() ||
      !username.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password.trim() ||
      !houseNumber.trim() ||
      !streetName.trim() ||
      !villageOrTown.trim() ||
      !city.trim() ||
      !district.trim() ||
      !state.trim() ||
      !pinCode.trim()
    ) {
      setErrorMsg(
        lang === 'te'
          ? 'దయచేసి మొత్తం 12 రిజిస్ట్రేషన్ మరియు చిరునామా వివరాలను పూర్తి చేయండి.'
          : lang === 'hi'
          ? 'कृपया सभी 12 पंजीकरण और पता विवरण भरें।'
          : 'Please complete all 12 registration and address fields.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.register({
        fullName: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role: selectedRole,
        address: {
          houseNumber: houseNumber.trim(),
          streetName: streetName.trim(),
          villageOrTown: villageOrTown.trim(),
          city: city.trim(),
          district: district.trim(),
          state: state.trim(),
          pinCode: pinCode.trim(),
        },
      });
      setAuthToken(res.token);
      onRegisterUser(res.user);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#17231C] flex flex-col relative overflow-x-hidden">
      <AnimatePresence mode="wait">
        {showSplash ? (
          <motion.div
            key="splash-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3 }}
            onClick={() => setShowSplash(false)}
            className="fixed inset-0 z-50 bg-gradient-to-br from-[#0F3D2A] via-[#134B34] to-[#0A291C] flex flex-col items-center justify-center px-6 text-center cursor-pointer select-none"
          >
            <div className="w-20 h-20 rounded-3xl bg-white/10 border border-amber-300/30 flex items-center justify-center text-amber-300 shadow-2xl mb-5">
              <Sprout className="w-10 h-10" aria-hidden="true" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white font-display">
              RythuMitra (రైతుమిత్ర)
            </h1>
            <p className="mt-2.5 text-sm sm:text-base font-medium text-emerald-100/90 max-w-md">
              {t.tagline}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="auth-content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="min-h-screen flex flex-col justify-between"
          >
            <header className="w-full px-4 sm:px-6 lg:px-12 py-3.5 bg-white border-b border-[#E4DEC9] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowSplash(true)}
                className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-[#0F3D2A] flex items-center justify-center text-amber-300 shadow-xs">
                  <Sprout className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="text-lg sm:text-xl font-bold tracking-tight text-[#0F3D2A] font-display">
                  RythuMitra (రైతుమిత్ర)
                </span>
              </button>

              <div
                role="group"
                aria-label="Language selection"
                className="inline-flex items-center gap-1 p-1 bg-[#F1EDE2] border border-[#DFD7C2] rounded-lg shrink-0"
              >
                {(
                  [
                    { id: 'en', label: 'English' },
                    { id: 'te', label: 'తెలుగు' },
                    { id: 'hi', label: 'हिन्दी' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeLang(item.id)}
                    className={`relative inline-flex items-center justify-center min-h-[36px] px-3 text-xs font-semibold leading-none rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      lang === item.id
                        ? 'text-white'
                        : 'text-[#4A584F] hover:text-[#17231C]'
                    }`}
                  >
                    {lang === item.id && (
                      <motion.span
                        layoutId="authLangIndicator"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-md bg-[#0F3D2A] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                ))}
              </div>
            </header>

            <main className="flex-1 flex items-center justify-center px-3 sm:px-6 py-6">
              <div
                className={`w-full ${
                  authMode === 'signup' ? 'max-w-2xl' : 'max-w-lg'
                } rm-card rounded-2xl p-5 sm:p-8 shadow-sm`}
              >
                <div className="flex flex-col items-center text-center pb-5 border-b border-[#E4DEC9]">
                  <div className="w-12 h-12 rounded-2xl bg-[#0F3D2A] flex items-center justify-center text-amber-300 shadow-xs mb-3">
                    <Sprout className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#0F3D2A] font-display">
                    {t.brandTitle} ({t.brandNative})
                  </h1>
                  <p className="text-xs text-[#5A675E] mt-1">{t.tagline}</p>

                  <div className="mt-4 grid grid-cols-2 w-full max-w-xs p-1 bg-[#F1EDE2] border border-[#DFD7C2] rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signin');
                        setErrorMsg('');
                      }}
                      className={`min-h-[40px] text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        authMode === 'signin'
                          ? 'bg-[#0F3D2A] text-white shadow-xs'
                          : 'text-[#4A584F] hover:text-[#17231C]'
                      }`}
                    >
                      {t.signIn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setErrorMsg('');
                      }}
                      className={`min-h-[40px] text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        authMode === 'signup'
                          ? 'bg-[#0F3D2A] text-white shadow-xs'
                          : 'text-[#4A584F] hover:text-[#17231C]'
                      }`}
                    >
                      {t.signUp}
                    </button>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="text-xs font-semibold text-[#36443B] mb-2.5">
                    {lang === 'te'
                      ? 'పాత్రను ఎంచుకోండి:'
                      : lang === 'hi'
                      ? 'अपनी भूमिका चुनें:'
                      : 'Select Role:'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {
                          role: 'farmer' as UserRole,
                          label: t.roleFarmer,
                          icon: <Tractor className="w-4 h-4 shrink-0" aria-hidden="true" />,
                        },
                        {
                          role: 'buyer' as UserRole,
                          label: t.roleBuyer,
                          icon: <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />,
                        },
                        {
                          role: 'market_admin' as UserRole,
                          label: t.roleMarketAdmin,
                          icon: <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />,
                        },
                      ] as const
                    ).map((item) => {
                      const active = selectedRole === item.role;
                      return (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => handleRoleSwitch(item.role)}
                          className={`flex items-center gap-2 min-h-[44px] p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0F3D2A] text-white border-[#0F3D2A] shadow-xs'
                              : 'bg-[#FAF8F3] text-[#17231C] border-[#E4DEC9] hover:bg-[#F1EDE2]'
                          }`}
                        >
                          <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                              active ? 'bg-white/15 text-amber-300' : 'bg-[#E9E3D3] text-[#0F3D2A]'
                            }`}
                          >
                            {item.icon}
                          </div>
                          <span className="text-xs font-bold truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-medium"
                  >
                    {errorMsg}
                  </div>
                )}

                {authMode === 'signin' ? (
                  <form onSubmit={handleSignInSubmit} className="mt-5 space-y-4">
                    <div>
                      <label htmlFor="signin-id" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                        {t.usernameOrEmail}
                      </label>
                      <input
                        id="signin-id"
                        type="text"
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder="e.g. ramarao"
                        className="w-full h-11 px-3.5 text-sm rm-input rounded-xl"
                      />
                    </div>

                    <div>
                      <label htmlFor="signin-pass" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                        {t.password}
                      </label>
                      <div className="relative">
                        <input
                          id="signin-pass"
                          type={showLoginPassword ? 'text' : 'password'}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full h-11 pl-3.5 pr-10 text-sm rm-input rounded-xl"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword((prev) => !prev)}
                          aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#5A675E] hover:text-[#17231C] cursor-pointer"
                        >
                          {showLoginPassword ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-6 text-sm font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                    >
                      <span>{t.signInBtn}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <div className="relative flex py-1 items-center">
                      <div className="flex-grow border-t border-[#E4DEC9]" />
                      <span className="shrink mx-3 text-[11px] font-medium text-[#6C776F] uppercase">
                        {lang === 'te' ? 'లేదా' : lang === 'hi' ? 'या' : 'or'}
                      </span>
                      <div className="flex-grow border-t border-[#E4DEC9]" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-6 text-sm font-semibold text-[#17231C] bg-[#FAF8F3] hover:bg-[#F1EDE2] border border-[#D8D0BA] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                        />
                      </svg>
                      <span>
                        {lang === 'te'
                          ? 'Google తో కొనసాగండి'
                          : lang === 'hi'
                          ? 'Google के साथ जारी रखें'
                          : 'Continue with Google'}
                      </span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSignUpSubmit} className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="su-name" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.fullName} *
                        </label>
                        <input
                          id="su-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-user" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.username} *
                        </label>
                        <input
                          id="su-user"
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-pass" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.password} *
                        </label>
                        <input
                          id="su-pass"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="su-email" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.emailAddress} *
                        </label>
                        <input
                          id="su-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-phone" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.phoneNumber} *
                        </label>
                        <input
                          id="su-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label htmlFor="su-house" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.houseNumber} *
                        </label>
                        <input
                          id="su-house"
                          type="text"
                          value={houseNumber}
                          onChange={(e) => setHouseNumber(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-street" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.streetName} *
                        </label>
                        <input
                          id="su-street"
                          type="text"
                          value={streetName}
                          onChange={(e) => setStreetName(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-village" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.villageOrTown} *
                        </label>
                        <input
                          id="su-village"
                          type="text"
                          value={villageOrTown}
                          onChange={(e) => setVillageOrTown(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label htmlFor="su-city" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.city} *
                        </label>
                        <input
                          id="su-city"
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-dist" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.district} *
                        </label>
                        <input
                          id="su-dist"
                          type="text"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-state" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.state} *
                        </label>
                        <input
                          id="su-state"
                          type="text"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="su-pin" className="block text-xs font-medium text-[#36443B] mb-1">
                          {t.pinCode} *
                        </label>
                        <input
                          id="su-pin"
                          type="text"
                          value={pinCode}
                          onChange={(e) => setPinCode(e.target.value)}
                          placeholder="522330"
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg font-mono"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-6 text-sm font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-xl cursor-pointer"
                    >
                      <span>{t.createAccountBtn}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
