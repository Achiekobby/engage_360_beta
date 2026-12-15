import * as Yup from 'yup';

const PHONE_PATTERN = /^\+?[0-9\s()-]{7,20}$/;
const phone = (required) => {
  const base = Yup.string().trim().matches(PHONE_PATTERN, {
    message: 'Enter a valid phone number',
    excludeEmptyString: true,
  });
  return required ? base.required('Phone number is required') : base;
};
const email = (required) => {
  const base = Yup.string().trim().email('Enter a valid email');
  return required ? base.required('Email is required') : base;
};

export const SECTION_SCHEMAS = {
  about: Yup.object({
    description: Yup.string().trim().max(500, 'Keep it under 500 characters'),
    tagline: Yup.string().trim().max(80, 'Keep it under 80 characters'),
  }),
  details: Yup.object({
    businessName: Yup.string().trim().required('Business name is required'),
    businessCategoryId: Yup.string(),
    location: Yup.string().trim().max(120, 'Keep it under 120 characters'),
    email: email(true),
    phone: phone(true),
    whatsapp: phone(false),
  }),
  contact: Yup.object({
    name: Yup.string().trim().max(80, 'Keep it under 80 characters'),
    email: email(false),
    phone: phone(false),
  }),
  socials: Yup.object({
    socials: Yup.array().of(
      Yup.object({
        platform: Yup.string().required('Choose a platform'),
        url: Yup.string()
          .trim()
          .matches(/^https?:\/\/\S+\.\S+/i, 'Enter a full link, starting with https://')
          .required('Add a link'),
      }),
    ),
  }),
};
