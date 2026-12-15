import { ErrorMessage, FieldArray, Form, Formik, Field } from 'formik';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import SlideDrawer from '../customer-engagement/customers/SlideDrawer';
import { useBusinessCategories } from '../../hooks/useBusinessCategories';
import { MAX_SOCIAL_LINKS, SECTIONS, SOCIAL_PLATFORMS } from './profileData';
import { SECTION_SCHEMAS } from './profileSchemas';

const FORM_ID = 'profile-edit-form';

const inputClass = (invalid) =>
  clsx(
    'w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-[#0B1354] outline-none transition-all placeholder:text-[#8B92A5] focus:ring-2',
    invalid
      ? 'border-[#E5484D] focus:border-[#E5484D] focus:ring-[#E5484D]/15'
      : 'border-[#E4E4E7] focus:border-primary/40 focus:ring-primary/10',
  );

// `values` arrives with the shared field props but must not reach the DOM input.
function FormField({ name, label, optional, hint, children, errors, touched, values, ...inputProps }) {
  const invalid = Boolean(errors[name] && touched[name]);

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 flex items-center justify-between text-sm font-semibold text-[#0B1354]">
        {label}
        {optional ? <span className="text-xs font-medium text-[#8B92A5]">Optional</span> : null}
      </label>
      {children || (
        <Field
          id={name}
          name={name}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${name}-error` : undefined}
          className={inputClass(invalid)}
          {...inputProps}
        />
      )}
      {hint && !invalid ? <p className="mt-1 text-xs text-[#717171]">{hint}</p> : null}
      <ErrorMessage name={name}>
        {(message) => (
          <p id={`${name}-error`} role="alert" className="mt-1.5 text-[13px] font-medium text-[#D6343A]">
            {message}
          </p>
        )}
      </ErrorMessage>
    </div>
  );
}

function AboutFields(props) {
  const length = props.values.description.length;

  return (
    <>
      <FormField
        {...props}
        name="description"
        label="Brief description"
        optional
        as="textarea"
        rows={5}
        placeholder="What does your business do, and who is it for?"
        hint={`${length}/500 characters`}
      />
      <FormField {...props} name="tagline" label="Tagline" optional placeholder="e.g. Good food. Great mood." />
    </>
  );
}

function DetailsFields(props) {
  const { data: categories = [], isPending } = useBusinessCategories();

  return (
    <>
      <FormField {...props} name="businessName" label="Business name" autoComplete="organization" />
      <FormField {...props} name="businessCategoryId" label="Business type" optional>
        <Field
          as="select"
          id="businessCategoryId"
          name="businessCategoryId"
          disabled={isPending && categories.length === 0}
          className={inputClass(false)}
        >
          <option value="">{isPending ? 'Loading…' : 'Select a business type'}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Field>
      </FormField>
      <FormField {...props} name="location" label="Location" optional placeholder="e.g. Abelemkpe, Accra" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField {...props} name="email" label="Email" type="email" autoComplete="email" />
        <FormField {...props} name="phone" label="Phone number" type="tel" autoComplete="tel" />
      </div>
      <FormField {...props} name="whatsapp" label="WhatsApp number" optional type="tel" />
    </>
  );
}

function ContactFields(props) {
  return (
    <>
      <FormField {...props} name="name" label="Full name" optional autoComplete="name" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField {...props} name="email" label="Email" optional type="email" />
        <FormField {...props} name="phone" label="Phone number" optional type="tel" />
      </div>
    </>
  );
}

function SocialFields({ values, errors, touched }) {
  return (
    <FieldArray name="socials">
      {({ push, remove }) => {
        const used = new Set(values.socials.map((social) => social.platform));
        const nextPlatform = SOCIAL_PLATFORMS.find((platform) => !used.has(platform));

        return (
          <div className="space-y-4">
            {values.socials.length === 0 ? (
              <p className="text-sm text-[#717171]">No social accounts yet. Add the pages customers can follow.</p>
            ) : null}

            {values.socials.map((social, index) => {
              const urlError = errors.socials?.[index]?.url;
              const showUrlError = Boolean(urlError && touched.socials?.[index]?.url);

              return (
                <div key={index} className="rounded-sm border border-[#EEF0F4] bg-[#FAFBFC] p-3">
                  <div className="flex items-center gap-2">
                    <Field
                      as="select"
                      name={`socials.${index}.platform`}
                      aria-label={`Platform ${index + 1}`}
                      className={inputClass(false)}
                    >
                      {SOCIAL_PLATFORMS.map((platform) => (
                        <option
                          key={platform}
                          value={platform}
                          disabled={platform !== social.platform && used.has(platform)}
                        >
                          {platform}
                        </option>
                      ))}
                    </Field>
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      aria-label={`Remove ${social.platform}`}
                      className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm text-[#717171] transition-colors hover:bg-[#FEECEC] hover:text-[#E53935] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E53935]/30"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                  <Field
                    name={`socials.${index}.url`}
                    type="url"
                    inputMode="url"
                    placeholder="https://"
                    aria-label={`${social.platform} link`}
                    aria-invalid={showUrlError}
                    className={clsx(inputClass(showUrlError), 'mt-2')}
                  />
                  {showUrlError ? (
                    <p role="alert" className="mt-1.5 text-[13px] font-medium text-[#D6343A]">
                      {urlError}
                    </p>
                  ) : null}
                </div>
              );
            })}

            {values.socials.length < MAX_SOCIAL_LINKS && nextPlatform ? (
              <button
                type="button"
                onClick={() => push({ platform: nextPlatform, url: '' })}
                className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                <Plus className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                Add another
              </button>
            ) : null}
          </div>
        );
      }}
    </FieldArray>
  );
}

const FIELDS = { about: AboutFields, details: DetailsFields, contact: ContactFields, socials: SocialFields };

function initialValuesFor(section, profile) {
  switch (section) {
    case 'about':
      return { description: profile.description, tagline: profile.tagline };
    case 'details':
      return {
        businessName: profile.businessName,
        businessCategoryId: String(profile.businessCategoryId || ''),
        location: profile.location,
        email: profile.email,
        phone: profile.phone,
        whatsapp: profile.whatsapp,
      };
    case 'contact':
      return { ...profile.contact };
    case 'socials':
      return { socials: profile.socials.map((social) => ({ ...social })) };
    default:
      return {};
  }
}

/** Maps a section's form values back onto the profile fields they edit. */
function toProfileChanges(section, values) {
  const trimmed = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]),
  );
  if (section === 'contact') return { contact: trimmed };
  if (section === 'socials') {
    return { socials: values.socials.map((social) => ({ platform: social.platform, url: social.url.trim() })) };
  }
  return trimmed;
}

export default function ProfileEditDrawer({ section, profile, onClose, onSave }) {
  const isOpen = Boolean(section && FIELDS[section]);
  const Fields = FIELDS[section];
  const copy = SECTIONS[section];

  return (
    <Formik
      key={section || 'closed'}
      initialValues={isOpen ? initialValuesFor(section, profile) : {}}
      validationSchema={isOpen ? SECTION_SCHEMAS[section] : undefined}
      validateOnBlur
      validateOnChange={false}
      onSubmit={(values, { setSubmitting }) => {
        onSave(toProfileChanges(section, values));
        setSubmitting(false);
      }}
    >
      {({ isSubmitting, values, errors, touched }) => (
        <SlideDrawer
          isOpen={isOpen}
          onClose={onClose}
          title={copy?.title || ''}
          subtitle={copy?.subtitle}
          footer={
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-10 cursor-pointer rounded-sm px-4 text-sm font-semibold text-[#717171] transition-colors hover:text-[#0B1354] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                Cancel
              </button>
              <button
                type="submit"
                form={FORM_ID}
                disabled={isSubmitting}
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-sm bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-[#320EB8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                Save changes
              </button>
            </div>
          }
        >
          {isOpen ? (
            <Form id={FORM_ID} noValidate className="space-y-4">
              <Fields values={values} errors={errors} touched={touched} />
            </Form>
          ) : null}
        </SlideDrawer>
      )}
    </Formik>
  );
}
