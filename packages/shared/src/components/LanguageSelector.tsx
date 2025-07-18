'use client';

import { useState } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useI18n } from '@imagine-creator/shared/i18n/i18n.context';
import { SupportedLocale } from '@imagine-creator/config';

interface LanguageSelectorProps {
  variant?: 'default' | 'compact' | 'icon-only';
  align?: 'start' | 'center' | 'end';
  size?: 'sm' | 'md' | 'lg';
  showFlag?: boolean;
  showNativeName?: boolean;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'default',
  align = 'end',
  size = 'md',
  showFlag = true,
  showNativeName = true,
  className,
}) => {
  const { locale, setLocale, localeInfo, availableLocales } = useI18n();
  const [isOpen, setIsOpen] = useState(false);

  const handleLocaleChange = (newLocale: SupportedLocale) => {
    setLocale(newLocale);
    setIsOpen(false);
  };

  const getButtonSize = () => {
    switch (size) {
      case 'sm':
        return 'h-8 px-2 text-sm';
      case 'lg':
        return 'h-12 px-4 text-base';
      default:
        return 'h-10 px-3 text-sm';
    }
  };

  const renderTriggerContent = () => {
    switch (variant) {
      case 'icon-only':
        return (
          <div className="flex items-center">
            <Globe className="h-4 w-4" />
          </div>
        );
      
      case 'compact':
        return (
          <div className="flex items-center space-x-2">
            {showFlag && <span className="text-sm">{localeInfo.flag}</span>}
            <span className="text-sm font-medium">{locale.toUpperCase()}</span>
            <ChevronDown className="h-3 w-3" />
          </div>
        );
      
      default:
        return (
          <div className="flex items-center space-x-2">
            <Globe className="h-4 w-4" />
            {showFlag && <span className="text-sm">{localeInfo.flag}</span>}
            <span className="text-sm font-medium">
              {showNativeName ? localeInfo.nativeName : localeInfo.name}
            </span>
            <ChevronDown className="h-3 w-3" />
          </div>
        );
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={`${getButtonSize()} ${className}`}
          aria-label="Select language"
        >
          {renderTriggerContent()}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align={align} className="w-56">
        {availableLocales.map((localeCode) => {
          const info = getLocaleInfo(localeCode);
          const isSelected = locale === localeCode;
          
          return (
            <DropdownMenuItem
              key={localeCode}
              onClick={() => handleLocaleChange(localeCode)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                {showFlag && (
                  <span className="text-base">{info.flag}</span>
                )}
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{info.name}</span>
                  {showNativeName && info.nativeName !== info.name && (
                    <span className="text-xs text-muted-foreground">
                      {info.nativeName}
                    </span>
                  )}
                </div>
              </div>
              
              {isSelected && (
                <Check className="h-4 w-4 text-primary" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// Utility function to get locale info (imported from config)
const getLocaleInfo = (localeCode: string) => {
  const localeMapping = {
    'en': { name: 'English', nativeName: 'English', flag: '🇺🇸' },
    'zh-CN': { name: 'Chinese (Simplified)', nativeName: '简体中文', flag: '🇨🇳' },
    'zh-TW': { name: 'Chinese (Traditional)', nativeName: '繁體中文', flag: '🇹🇼' },
    'ja': { name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
    'ko': { name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
    'es': { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
    'fr': { name: 'French', nativeName: 'Français', flag: '🇫🇷' },
    'de': { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
    'ru': { name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  };
  
  return localeMapping[localeCode as keyof typeof localeMapping] || localeMapping.en;
};

export default LanguageSelector;