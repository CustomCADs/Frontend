import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { i18n as defaultI18n } from '@/app/locales/i18n';
import type { AllowedLanguage } from '@/types/locale';
import { updateI18n } from '../language';

type I18n = typeof defaultI18n;

const createInstance = (language: string) => {
	const changeLanguage = vi.fn();
	const instance = { language, changeLanguage } as unknown as I18n;
	return { instance, changeLanguage };
};

describe('updateI18n utility tests', () => {
	let changeLanguage: ReturnType<typeof vi.fn>;
	let instance: I18n;

	beforeEach(() => {
		({ instance, changeLanguage } = createInstance('en-GB'));
	});

	it('changes the language when it differs and is allowed', () => {
		// Arrange
		const language: AllowedLanguage = 'bg-BG';

		// Act
		updateI18n({ instance, language });

		// Assert
		expect(changeLanguage).toHaveBeenCalledTimes(1);
		expect(changeLanguage).toHaveBeenCalledWith('bg-BG');
	});

	it('does not change the language when it is already active', () => {
		// Arrange
		const language: AllowedLanguage = 'en-GB';

		// Act
		updateI18n({ instance, language });

		// Assert
		expect(changeLanguage).not.toHaveBeenCalled();
	});

	it('does not change the language when none is provided', () => {
		// Arrange
		// Act
		updateI18n({ instance });

		// Assert
		expect(changeLanguage).not.toHaveBeenCalled();
	});

	it('does not change the language when it is not allowed', () => {
		// Arrange
		// Simulates a runtime value outside AllowedLanguage.
		const language = 'fr-FR' as AllowedLanguage;

		// Act
		updateI18n({ instance, language });

		// Assert
		expect(changeLanguage).not.toHaveBeenCalled();
	});

	it('does not change the language when the value is an empty string', () => {
		// Arrange
		const language = '' as AllowedLanguage;

		// Act
		updateI18n({ instance, language });

		// Assert
		expect(changeLanguage).not.toHaveBeenCalled();
	});

	it('changes the language when the instance has no language set', () => {
		// Arrange
		({ instance, changeLanguage } = createInstance(''));
		const language: AllowedLanguage = 'en-GB';

		// Act
		updateI18n({ instance, language });

		// Assert
		expect(changeLanguage).toHaveBeenCalledWith('en-GB');
	});
});
