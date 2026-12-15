import { useEffect, useMemo, useRef, useState } from 'react';
import { Form, Formik, useFormikContext } from 'formik';
import { clsx } from 'clsx';
import {
  Award,
  Bell,
  CalendarDays,
  CheckCircle2,
  Eye,
  Gift,
  ImagePlus,
  MessageSquare,
  Save,
  Wallet,
} from 'lucide-react';
import {
  ALERT_DAY_OPTIONS,
  ANNIVERSARY_TIME_OPTIONS,
  APPROVAL_OPTIONS,
  CHANNEL_OPTIONS,
  CTA_OPTIONS,
  DEFAULT_AUTOMATION_SETTINGS,
  MEDIA_SETTING_KEYS,
  OFFER_SETUP_OPTIONS,
  SENDING_TIME_OPTIONS,
  applyEnabledDefaults,
  getPopulatedAutomationSettings,
  getSettingsUiCopy,
} from './settingsData';
import { getAutomationSettingsSchema } from './settingsValidation';
import { mapApiFieldErrors } from '../../../services/customer-engagement/automationSettings';
import { useAutomationMedia } from '../../../hooks/useAutomationSettings';
import { SettingsKindProvider, useSettingsKindCopy } from './settingsKindContext';
import AutomationCustomerPreview from './AutomationCustomerPreview';
import AutomationMediaSegment from './AutomationMediaSegment';
import AutomationSegmentNav, { SETTINGS_SEGMENTS } from './AutomationSegmentNav';
import MessageTemplateDrawer from './MessageTemplateDrawer';
import SlideDrawer from '../customers/SlideDrawer';
import ModalShell from '../../ui/ModalShell';
import {
  SettingsSelectField,
  SettingsTextArea,
  SettingsTextField,
  ToolbarSelect,
} from './AutomationSettingsFields';

const KIND_ICONS = {
  gift: Gift,
  message: MessageSquare,
  award: Award,
  calendar: CalendarDays,
  bell: Bell,
  wallet: Wallet,
};

// Media is saved by its own API, so it never counts as an unsaved settings change.
const NON_SETTINGS_KEYS = new Set([...MEDIA_SETTING_KEYS, 'attachmentType']);

function ChannelToolbar({ onOpenTemplates, activeTemplateName, onChannelChange }) {
  const { values, setFieldValue, errors, touched } = useFormikContext();

  return (
    <>
      <ToolbarSelect
        value={values.channel}
        onChange={(event) => {
          const next = event.target.value;
          setFieldValue('channel', next);
          onChannelChange?.(next);
        }}
        options={CHANNEL_OPTIONS}
        ariaLabel="Select channel"
        hasError={Boolean(touched.channel && errors.channel)}
        minWidthClass="min-w-[9.5rem]"
      />
      <button
        type="button"
        onClick={onOpenTemplates}
        className="cursor-pointer rounded-full border border-[#E4E4E7] bg-white px-4 py-2 text-sm font-semibold text-[#0B1354] transition-colors hover:border-primary/30 hover:bg-[#F7F8FF]"
      >
        {activeTemplateName ? 'Change Template' : 'Choose Template'}
      </button>
    </>
  );
}

function OfferSetupToolbar() {
  const { values, setFieldValue } = useFormikContext();

  return (
    <ToolbarSelect
      value={values.offerSetup}
      onChange={(event) => {
        const next = event.target.value;
        setFieldValue('offerSetup', next);
        if (next === 'attachment-only') {
          setFieldValue('attachmentType', 'image');
        }
      }}
      options={OFFER_SETUP_OPTIONS}
      ariaLabel="Offer set-up"
      minWidthClass="min-w-[11.5rem]"
    />
  );
}

function CtaFieldEffects() {
  const { values, setFieldValue } = useFormikContext();

  useEffect(() => {
    if (values.callToAction !== 'other' && values.customCtaLabel) {
      setFieldValue('customCtaLabel', '');
    }
  }, [values.callToAction, values.customCtaLabel, setFieldValue]);

  useEffect(() => {
    if (!values.callToAction && values.ctaLink) {
      setFieldValue('ctaLink', '');
    }
  }, [values.callToAction, values.ctaLink, setFieldValue]);

  return null;
}

function EnabledDefaultsEffect({ kindId }) {
  const { values, setValues } = useFormikContext();
  const wasEnabledRef = useRef(values.enabled);
  const valuesRef = useRef(values);
  valuesRef.current = values;

  useEffect(() => {
    const justEnabled = values.enabled && !wasEnabledRef.current;
    wasEnabledRef.current = values.enabled;

    if (!justEnabled) return;

    setValues(
      applyEnabledDefaults(valuesRef.current, getPopulatedAutomationSettings(kindId)),
      false,
    );
  }, [values.enabled, setValues, kindId]);

  return null;
}

function OfferSegment() {
  const { values } = useFormikContext();
  const { help, placeholders } = useSettingsKindCopy();

  if (values.offerSetup !== 'offer-setup') {
    return (
      <p className="rounded-sm border border-dashed border-[#D4D8E4] bg-[#FAFBFC] px-5 py-8 text-center text-sm text-[#717171]">
        {values.offerSetup === 'attachment-only'
          ? 'Your message goes out with a single attachment. Add it in the Media tab.'
          : 'Only your message is sent. Choose another set-up above to add offer details.'}
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <SettingsTextArea
        id="description"
        name="description"
        label="Description"
        placeholder={placeholders.description}
        rows={4}
        help={help.description}
      />
      <SettingsTextField
        id="voucherCode"
        name="voucherCode"
        label="Voucher / Offer Code"
        placeholder={placeholders.voucherCode}
        optional
        help={help.voucherCode}
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        <SettingsTextField
          id="offerExpiryDate"
          name="offerExpiryDate"
          label="Offer Expiry Date"
          placeholder="Select"
          type="date"
          help={help.offerExpiryDate}
        />
        <SettingsTextField
          id="price"
          name="price"
          label="Price"
          placeholder="Enter price"
          help={help.price}
        />
        <SettingsTextField
          id="discountedPrice"
          name="discountedPrice"
          label="Discounted Price"
          placeholder="Enter discounted price"
          help={help.discountedPrice}
        />
      </div>
    </div>
  );
}

function SegmentPanel({ segment, actions, children }) {
  return (
    <section
      id={`segment-panel-${segment.id}`}
      role="tabpanel"
      aria-labelledby={`segment-tab-${segment.id}`}
      className="rounded-sm border border-[#EEF0F4] bg-white"
    >
      <div className="flex flex-col gap-3 border-b border-[#EDE8F8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">{segment.title}</h2>
          <p className="mt-0.5 text-xs text-[#717171] sm:text-sm">{segment.description}</p>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function SettingsBlock({ title, description, actions, children }) {
  return (
    <section className="rounded-sm border border-[#EEF0F4] bg-white">
      <div className="flex flex-col gap-3 border-b border-[#EDE8F8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-base font-bold text-[#0B1354] sm:text-lg">{title}</h2>
          <p className="mt-0.5 text-xs text-[#717171] sm:text-sm">{description}</p>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

const MEDIA_SEGMENT_INDEX = SETTINGS_SEGMENTS.findIndex((segment) => segment.id === 'media');

function MediaPromptModal({ open, onClose, onContinue }) {
  return (
    <ModalShell open={open} onClose={onClose} labelledBy="media-prompt-title" size="md">
      <div className="px-6 pb-2 pt-8 text-center sm:px-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E8F8EF] text-[#1F9D55]">
          <CheckCircle2 className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
        </span>
        <h2 id="media-prompt-title" className="mt-4 text-xl font-bold text-[#0B1354]">
          Settings saved
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#717171]">
          Your message and offer are ready. Add or update the banner and attachment so customers
          get the full picture.
        </p>
      </div>
      <div className="flex flex-col-reverse gap-2 px-6 pb-6 pt-5 sm:flex-row sm:justify-center sm:px-8">
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-sm border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1354] transition-colors hover:bg-[#F4F5F7]"
        >
          Maybe later
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#320EB8]"
        >
          <ImagePlus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          Update media
        </button>
      </div>
    </ModalShell>
  );
}

function SettingsFooter({ segmentIndex, onSegmentChange, onClose, isSubmitting }) {
  const { values, initialValues } = useFormikContext();
  const isLast = segmentIndex === SETTINGS_SEGMENTS.length - 1;

  const hasUnsaved = useMemo(
    () =>
      Object.keys(values).some(
        (key) => !NON_SETTINGS_KEYS.has(key) && values[key] !== initialValues[key],
      ),
    [values, initialValues],
  );

  return (
    <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF0F4] bg-white/95 py-3 backdrop-blur-sm">
      <p
        role="status"
        className={clsx(
          'flex items-center gap-2 text-xs font-medium',
          hasUnsaved ? 'text-[#B45309]' : 'text-[#717171]',
        )}
      >
        <span
          className={clsx('h-2 w-2 rounded-full', hasUnsaved ? 'bg-[#F59E0B]' : 'bg-[#22C55E]')}
          aria-hidden="true"
        />
        {hasUnsaved ? 'Unsaved changes' : 'All changes saved'}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {segmentIndex > 0 ? (
          <button
            type="button"
            onClick={() => onSegmentChange(segmentIndex - 1)}
            className="cursor-pointer rounded-sm px-3 py-2 text-sm font-semibold text-[#5B5F7B] transition-colors hover:bg-[#F4F5F7]"
          >
            Back
          </button>
        ) : null}
        {!isLast ? (
          <button
            type="button"
            onClick={() => onSegmentChange(segmentIndex + 1)}
            className="cursor-pointer rounded-sm border border-primary bg-white px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-[#F7F8FF]"
          >
            Next
          </button>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-sm border border-[#E4E4E7] bg-white px-4 py-2 text-sm font-semibold text-[#0B1354] transition-colors hover:bg-[#F4F5F7]"
        >
          Close
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#320EB8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" strokeWidth={2} />
          {isSubmitting ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </div>
  );
}

/** Jumps to the first segment holding a validation error once a submit attempt has finished. */
function SubmitErrorJump({ onJump }) {
  const { errors, submitCount, isSubmitting } = useFormikContext();

  useEffect(() => {
    if (!submitCount || isSubmitting) return;
    const index = SETTINGS_SEGMENTS.findIndex((segment) =>
      segment.fields.some((field) => errors[field]),
    );
    if (index >= 0) onJump(index);
    // Only a finished submit should move the user, not every keystroke that changes errors.
  }, [submitCount, isSubmitting]);

  return null;
}

export default function AutomationSettingsForm({
  kindId = 'birthday',
  initialValues = DEFAULT_AUTOMATION_SETTINGS,
  title,
  subtitle,
  onClose,
  onSaved,
}) {
  const [templateDrawerOpen, setTemplateDrawerOpen] = useState(false);
  const [previewDrawerOpen, setPreviewDrawerOpen] = useState(false);
  const [activeTemplateId, setActiveTemplateId] = useState('');
  const [activeTemplateName, setActiveTemplateName] = useState('');
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [mediaPromptOpen, setMediaPromptOpen] = useState(false);

  const media = useAutomationMedia(kindId);
  const uiCopy = useMemo(() => getSettingsUiCopy(kindId), [kindId]);
  const validationSchema = useMemo(() => getAutomationSettingsSchema(kindId), [kindId]);
  const HeaderIcon = KIND_ICONS[uiCopy.headerIcon] ?? Gift;
  const pageTitle = title ?? uiCopy.title;
  const pageSubtitle = subtitle ?? uiCopy.subtitle;
  const segment = SETTINGS_SEGMENTS[segmentIndex];

  return (
    <SettingsKindProvider kindId={kindId}>
      <Formik
        initialValues={initialValues}
        enableReinitialize
        validationSchema={validationSchema}
        onSubmit={async (values, helpers) => {
          try {
            await onSaved?.(values);
            // Media is saved separately, so nudge the user there once the settings are stored.
            if (values.offerSetup !== 'message-only' && segmentIndex !== MEDIA_SEGMENT_INDEX) {
              setMediaPromptOpen(true);
            }
          } catch (error) {
            // The parent reports the failure; server field errors are shown beside their fields.
            if (error?.fieldErrors) helpers.setErrors(mapApiFieldErrors(error.fieldErrors));
          } finally {
            helpers.setSubmitting(false);
          }
        }}
      >
        {({ values, setFieldValue, isSubmitting, setFieldTouched }) => (
          <Form className="space-y-5 sm:space-y-6" noValidate>
            <CtaFieldEffects />
            <EnabledDefaultsEffect kindId={kindId} />
            <SubmitErrorJump onJump={setSegmentIndex} />
            <MediaPromptModal
              open={mediaPromptOpen}
              onClose={() => setMediaPromptOpen(false)}
              onContinue={() => {
                setMediaPromptOpen(false);
                setSegmentIndex(MEDIA_SEGMENT_INDEX);
              }}
            />
            <MessageTemplateDrawer
              isOpen={templateDrawerOpen}
              onClose={() => setTemplateDrawerOpen(false)}
              channel={values.channel || 'sms'}
              kindId={kindId}
              activeTemplateId={activeTemplateId}
              onUse={(template) => {
                const setup = template.offerSetup || 'message-only';

                setFieldValue('offerSetup', setup);
                setFieldValue('title', template.title);
                setFieldValue('message', template.message);
                setFieldValue('callToAction', template.callToAction);
                setFieldValue('customCtaLabel', '');
                setFieldValue('ctaLink', template.ctaLink || '');

                if (setup === 'offer-setup') {
                  setFieldValue('description', template.description || '');
                  setFieldValue('voucherCode', template.voucherCode || '');
                  setFieldValue('offerVisual', template.offerVisual || 'image');
                  setFieldValue('price', template.price || '');
                  setFieldValue('discountedPrice', template.discountedPrice || '');
                  setFieldValue('attachmentType', 'image');
                } else if (setup === 'attachment-only') {
                  setFieldValue('attachmentType', template.attachmentType || 'image');
                  setFieldValue('description', '');
                  setFieldValue('voucherCode', '');
                  setFieldValue('price', '');
                  setFieldValue('discountedPrice', '');
                } else {
                  setFieldValue('description', '');
                  setFieldValue('voucherCode', '');
                  setFieldValue('price', '');
                  setFieldValue('discountedPrice', '');
                }

                setFieldTouched('title', false);
                setFieldTouched('message', false);
                setFieldTouched('callToAction', false);
                setFieldTouched('ctaLink', false);
                setActiveTemplateId(template.id);
                setActiveTemplateName(template.name);
                setTemplateDrawerOpen(false);
              }}
            />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                  <HeaderIcon className="h-5 w-5" strokeWidth={2} />
                </span>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[#0B1354] sm:text-[1.75rem]">
                    {pageTitle}
                  </h1>
                  <p className="mt-1 text-sm text-[#717171] sm:text-base">{pageSubtitle}</p>
                </div>
              </div>

              <div className="inline-flex self-start rounded-full bg-[#F0F2F7] p-1">
                <button
                  type="button"
                  onClick={() => setFieldValue('enabled', true)}
                  className={clsx(
                    'cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition-colors',
                    values.enabled
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-[#717171] hover:text-[#0B1354]',
                  )}
                >
                  Enable
                </button>
                <button
                  type="button"
                  onClick={() => setFieldValue('enabled', false)}
                  className={clsx(
                    'cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition-colors',
                    !values.enabled
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-[#717171] hover:text-[#0B1354]',
                  )}
                >
                  Disable
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-6 lg:gap-8">
              <div className="min-w-0 space-y-4 lg:col-span-4">
                <AutomationSegmentNav
                  activeIndex={segmentIndex}
                  onChange={setSegmentIndex}
                />

                {segment.id === 'settings' ? (
                  <div
                    id="segment-panel-settings"
                    role="tabpanel"
                    aria-labelledby="segment-tab-settings"
                    className="space-y-4"
                  >
                    <SettingsBlock title="Basic settings" description="Approval, timing and when this automation sends.">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                        <SettingsSelectField
                          id="approvalOption"
                          name="approvalOption"
                          label={uiCopy.labels.approvalOption}
                          placeholder={uiCopy.placeholders.approvalOption}
                          options={APPROVAL_OPTIONS}
                          help={uiCopy.help.approvalOption}
                        />
                        <SettingsSelectField
                          id="alertDays"
                          name="alertDays"
                          label={uiCopy.labels.alertDays}
                          placeholder={uiCopy.placeholders.alertDays}
                          options={ALERT_DAY_OPTIONS}
                          help={uiCopy.help.alertDays}
                        />
                        <SettingsSelectField
                          id="sendingTime"
                          name="sendingTime"
                          label={uiCopy.labels.sendingTime}
                          placeholder={uiCopy.placeholders.sendingTime}
                          options={SENDING_TIME_OPTIONS}
                          help={uiCopy.help.sendingTime}
                        />
                        {kindId === 'anniversary' ? (
                          <SettingsSelectField
                            id="anniversaryTime"
                            name="anniversaryTime"
                            label={uiCopy.labels.anniversaryTime}
                            placeholder={uiCopy.placeholders.anniversaryTime}
                            options={ANNIVERSARY_TIME_OPTIONS}
                            help={uiCopy.help.anniversaryTime}
                          />
                        ) : null}
                      </div>
                    </SettingsBlock>

                    <SettingsBlock
                      title="Channel & message"
                      description="Pick a channel and write what your customers receive."
                      actions={
                      <ChannelToolbar
                        onOpenTemplates={() => setTemplateDrawerOpen(true)}
                        activeTemplateName={activeTemplateName}
                        onChannelChange={() => {
                          setActiveTemplateId('');
                          setActiveTemplateName('');
                        }}
                      />
                      }
                    >
                      {activeTemplateName ? (
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#EDE8F8] bg-[#F7F8FF] px-3 py-2.5">
                          <p className="text-xs text-[#5B5F7B]">
                            Using template:{' '}
                            <span className="font-semibold text-[#0B1354]">{activeTemplateName}</span>
                            . You can edit any field below.
                          </p>
                          <button
                            type="button"
                            onClick={() => setTemplateDrawerOpen(true)}
                            className="cursor-pointer text-xs font-semibold text-primary hover:text-primary/80"
                          >
                            Browse templates
                          </button>
                        </div>
                      ) : null}

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                        <SettingsTextField
                          id="title"
                          name="title"
                          label={uiCopy.labels.title}
                          placeholder={uiCopy.placeholders.title}
                          help={uiCopy.help.title}
                        />
                        <SettingsSelectField
                          id="callToAction"
                          name="callToAction"
                          label={uiCopy.labels.callToAction}
                          placeholder={uiCopy.placeholders.callToAction}
                          options={CTA_OPTIONS}
                          help={uiCopy.help.callToAction}
                        />
                        {values.callToAction === 'other' ? (
                          <SettingsTextField
                            id="customCtaLabel"
                            name="customCtaLabel"
                            label={uiCopy.labels.customCtaLabel}
                            placeholder={uiCopy.placeholders.customCtaLabel}
                            help={uiCopy.help.customCtaLabel}
                          />
                        ) : null}
                        {values.callToAction ? (
                          <SettingsTextField
                            id="ctaLink"
                            name="ctaLink"
                            label={uiCopy.labels.ctaLink}
                            placeholder={uiCopy.placeholders.ctaLink}
                            type="url"
                            help={uiCopy.help.ctaLink}
                          />
                        ) : null}
                        <div className="md:col-span-2">
                          <SettingsTextArea
                            id="message"
                            name="message"
                            label={uiCopy.labels.message}
                            placeholder={uiCopy.placeholders.message}
                            rows={5}
                            help={uiCopy.help.message}
                          />
                        </div>
                      </div>
                    </SettingsBlock>

                    <SettingsBlock
                      title="Offer details"
                      description="Choose the set-up and fill in what you are offering."
                      actions={<OfferSetupToolbar />}
                    >
                      <OfferSegment />
                    </SettingsBlock>
                  </div>
                ) : null}

                {segment.id === 'media' ? (
                  <SegmentPanel segment={segment}>
                    <AutomationMediaSegment media={media} />
                  </SegmentPanel>
                ) : null}

                <SettingsFooter
                  segmentIndex={segmentIndex}
                  onSegmentChange={setSegmentIndex}
                  onClose={onClose}
                  isSubmitting={isSubmitting}
                />
              </div>

            <div className="relative hidden min-w-0 lg:col-span-2 lg:block lg:h-full">
              <AutomationCustomerPreview variant="panel" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPreviewDrawerOpen(true)}
            className="fixed bottom-5 right-4 z-[200] inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(58,16,205,0.35)] transition-colors hover:bg-[#320EB8] lg:hidden"
          >
            <Eye className="h-4 w-4" strokeWidth={2} />
            Preview
          </button>

          <div className="lg:hidden">
            <SlideDrawer
              isOpen={previewDrawerOpen}
              onClose={() => setPreviewDrawerOpen(false)}
              title="Customer preview"
              subtitle="Live iPhone view for your selected channel."
              maxWidth="max-w-md"
            >
              <AutomationCustomerPreview variant="drawer" screenWidth={260} />
            </SlideDrawer>
          </div>
          </Form>
        )}
      </Formik>
    </SettingsKindProvider>
  );
}
