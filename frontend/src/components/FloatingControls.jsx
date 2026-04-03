import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../i18n';
import { Sun, Moon, Settings, Languages } from 'lucide-react';

export default function FloatingControls() {
    const { theme, toggleTheme } = useTheme();
    const { language, toggleLanguage } = useLanguage();
    const [open, setOpen] = useState(false);

    return (
        <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
            {open && (
                <>
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        style={{
                            width: 48, height: 48, borderRadius: '50%',
                            background: theme === 'dark' ? 'linear-gradient(135deg, #f59e0b, #f97316)' : 'linear-gradient(135deg, #1e1b4b, #312e81)',
                            border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 22, boxShadow: '0 4px 15px rgba(0,0,0,0.3)', transition: 'transform 0.2s',
                        }}
                        title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
                    >
                        {theme === 'dark' ? <Sun size={22} className="text-white" /> : <Moon size={22} className="text-white" />}
                    </button>

                    {/* Language Toggle */}
                    <button
                        onClick={toggleLanguage}
                        style={{
                            width: 48, height: 48, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
                            border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 13, fontWeight: 900, color: '#fff', boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                            letterSpacing: 0.5,
                        }}
                        title={language === 'en' ? 'Switch to Amharic' : 'Switch to English'}
                    >
                        {language === 'en' ? 'አማ' : 'EN'}
                    </button>
                </>
            )}

            {/* Main FAB button */}
            <button
                onClick={() => setOpen(!open)}
                style={{
                    width: 56, height: 56, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                    border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 24, color: '#fff', boxShadow: '0 6px 20px rgba(79,70,229,0.4)',
                    transition: 'transform 0.3s', transform: open ? 'rotate(45deg)' : 'rotate(0)',
                }}
            >
                <Settings size={28} />
            </button>
        </div>
    );
}
