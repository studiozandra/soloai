import { languages } from '$lib/shared.js';

export interface TranslationConfig {
  // Single types (different API path structure)
  singleTypes?: string[];
  
  // Model to API endpoint mapping (for pluralization)
  modelToEndpoint?: Record<string, string>;
  
  // Source locale (usually 'en')
  sourceLocale: string;
  
  // Target locales for translation
  targetLocales: string[];
  
  // Field patterns to identify translatable content
  translatableFieldPatterns: {
    textFields: string[];
    richTextFields: string[];
    excludeFields: string[];
  };
  
  // OpenAI model configuration
  openaiModel: string;
}

export const defaultTranslationConfig: TranslationConfig = {
  sourceLocale: 'en',
  
  targetLocales: languages.filter(lang => lang.languageCode !== 'en').map(lang => lang.languageCode),
  
  translatableFieldPatterns: {
    textFields: [
      'title',
      'content', 
      'description',
      'text',
      'body',
      'summary',
      'name',
      'label',
      'placeholder',
      'alt',
      'caption'
    ],
    richTextFields: [
      'content',
      'body', 
      'description',
      'text'
    ],
    excludeFields: [
      'id',
      'documentId',
      'locale',
      'createdAt',
      'updatedAt',
      'publishedAt',
      'slug',
      'url',
      'email',
      'password',
      'token',
      'key',
      'secret'
    ]
  },
  
  openaiModel: 'gpt-5',
};

export function isFieldTranslatable(fieldName: string, fieldValue: any, config: TranslationConfig = defaultTranslationConfig): boolean {
  const { translatableFieldPatterns } = config;
  
  // Skip excluded fields
  if (translatableFieldPatterns.excludeFields.some(pattern => 
    fieldName.toLowerCase().includes(pattern.toLowerCase())
  )) {
    return false;
  }
  
  // Check if field name matches translatable patterns
  const isTextFieldPattern = translatableFieldPatterns.textFields.some(pattern =>
    fieldName.toLowerCase().includes(pattern.toLowerCase())
  );
  
  const isRichTextPattern = translatableFieldPatterns.richTextFields.some(pattern =>
    fieldName.toLowerCase().includes(pattern.toLowerCase())
  );
  
  // Text fields
  if (typeof fieldValue === 'string' && isTextFieldPattern) {
    return fieldValue.trim().length > 0;
  }
  
  // Rich text fields (Strapi blocks format)
  if (Array.isArray(fieldValue) && isRichTextPattern) {
    return fieldValue.length > 0 && 
           fieldValue[0] && 
           typeof fieldValue[0] === 'object' && 
           fieldValue[0].type && 
           fieldValue[0].children;
  }
  
  return false;
}

export function getOpenAIModel(config: TranslationConfig = defaultTranslationConfig): string {
  return config.openaiModel;
}