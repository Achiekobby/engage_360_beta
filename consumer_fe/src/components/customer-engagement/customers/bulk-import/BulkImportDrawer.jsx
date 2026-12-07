import { useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Download, Loader2, Save, Upload } from 'lucide-react';
import SlideDrawer from '../SlideDrawer';
import ExcelUploader from './ExcelUploader';
import ValidationSummary from './ValidationSummary';
import ValidationIssuesTable from './ValidationIssuesTable';
import ImportActions from './ImportActions';
import TemplateFieldPicker from './TemplateFieldPicker';
import HeadingPreview from './HeadingPreview';
import ImportStepNav from './ImportStepNav';
import TemplateSheetPreview from './TemplateSheetPreview';
import { useContactImportWorkflow } from '../../../../hooks/useContactImportWorkflow';
import { useContactFields } from '../../../../hooks/useContactFields';
import {
  createCustomContactField,
  markConfiguredContactFields,
  rememberContactField,
  rememberConfiguredContactFields,
  saveContactFieldsConfiguration,
  STANDARD_FIELD_KEYS,
} from '../../../../services/customer-engagement/contactFields';
import {
  readCollectionColumns,
  rememberCollectionColumns,
} from '../../../../services/customer-engagement/collectionColumns';
import { downloadContactsExcelTemplate } from '../../../../services/customer-engagement/contactImport';
import { IMPORT_STATUSES, normalizeHeaderName } from '../../../../utils/contact-import/constants';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { notifyError, notifySuccess } from '../../../../utils/toast';

function selectionSignature(columns = []) {
  return columns
    .map((field) => field.key)
    .filter(Boolean)
    .sort()
    .join('|');
}

function UnsavedColumnsCue({ columns, saving, disabled, note, onSave }) {
  const shown = columns.slice(0, 4);
  const hidden = columns.length - shown.length;
  const detail = note
    ? note
    : columns.length
      ? 'These columns are in the file, but upload stays locked until you save them.'
      : 'Save the current columns to unlock the template and upload.';

  return (
    <div
      role="status"
      className="rounded-sm border border-primary/20 bg-[#F7F8FF] px-3.5 py-3"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#0B1354]">Save current changes</p>
          <p className="mt-0.5 text-sm leading-relaxed text-[#52525B]">{detail}</p>
          {shown.length ? (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {shown.map((field) => (
                <li
                  key={field.key}
                  className="max-w-full break-words rounded-sm bg-white px-2 py-0.5 text-xs font-semibold text-primary ring-1 ring-inset ring-primary/15"
                >
                  {field.label || field.key}
                </li>
              ))}
              {hidden > 0 ? (
                <li className="rounded-sm bg-white px-2 py-0.5 text-xs font-semibold text-[#52525B] ring-1 ring-inset ring-[#E4E4E7]">
                  +{hidden} more
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onSave}
          disabled={disabled || saving}
          className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm bg-primary px-3.5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(58,16,205,0.28)] transition-colors hover:bg-[#320EB8] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none sm:w-auto"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
          ) : (
            <Save className="h-4 w-4" strokeWidth={2.5} />
          )}
          {saving ? 'Saving…' : 'Save now'}
        </button>
      </div>
    </div>
  );
}

export default function BulkImportDrawer({
  isOpen,
  onClose,
  collection,
  onImported,
}) {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const token = useAppSelector((state) => state.auth.user?.token);
  const tokenType = useAppSelector((state) => state.auth.user?.tokenType) || 'Bearer';
  const bodyRef = useRef(null);
  const resultsRef = useRef(null);

  const workflow = useContactImportWorkflow({
    collectionId: collection?.id,
    token,
    tokenType,
  });
  const contactFields = useContactFields(isOpen);
  const [selectedKeys, setSelectedKeys] = useState(() => new Set());
  const [addedCustom, setAddedCustom] = useState([]);
  const [customDraft, setCustomDraft] = useState('');
  const [customError, setCustomError] = useState('');
  const [addingCustom, setAddingCustom] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [savedSignature, setSavedSignature] = useState('');
  const [step, setStep] = useState(1);
  const [templateDownloaded, setTemplateDownloaded] = useState(false);
  const reduceMotion = useReducedMotion();
  const seededSignatureRef = useRef('');
  const autoSaveSignatureRef = useRef('');

  const templateColumns = useMemo(() => {
    const optional = [...contactFields.recommended, ...contactFields.custom, ...addedCustom].filter(
      (field) => selectedKeys.has(field.key),
    );
    const seen = new Set(contactFields.standard.map((field) => field.key));
    return [
      ...contactFields.standard,
      ...optional.filter((field) => {
        if (seen.has(field.key)) return false;
        seen.add(field.key);
        return true;
      }),
    ];
  }, [addedCustom, contactFields.custom, contactFields.recommended, contactFields.standard, selectedKeys]);

  const currentSignature = selectionSignature(templateColumns);
  const configurationSaved = Boolean(savedSignature) && savedSignature === currentSignature;
  const collectionOptionalKeys = useMemo(() => {
    if (!isOpen) return [];
    const known = new Set(
      [...contactFields.recommended, ...contactFields.custom].map((field) => field.key),
    );
    return readCollectionColumns(collection?.id).filter((key) => known.has(key));
  }, [collection?.id, contactFields.custom, contactFields.recommended, isOpen]);
  const collectionOptionalSignature = collectionOptionalKeys.join('|');
  const selectedOptionalSignature = templateColumns
    .map((field) => field.key)
    .filter((key) => !STANDARD_FIELD_KEYS.includes(key))
    .sort()
    .join('|');
  const missingFieldIds = templateColumns.filter((field) => !field.id);
  const canSaveConfiguration =
    templateColumns.length > 0 && missingFieldIds.length === 0 && !configurationSaved;
  const pendingOptional = templateColumns.filter(
    (field) => !STANDARD_FIELD_KEYS.includes(field.key) && !collectionOptionalKeys.includes(field.key),
  );
  const selectionReady =
    !contactFields.isLoading &&
    collectionOptionalKeys.every((key) => selectedKeys.has(key));
  const autoSavePending =
    Boolean(collectionOptionalSignature) &&
    selectedOptionalSignature === collectionOptionalSignature;
  const showSaveCue =
    isOpen && selectionReady && !configurationSaved && !autoSavePending && templateColumns.length > 0;

  useEffect(() => {
    if (isOpen) return undefined;
    workflow.reset();
    setSelectedKeys(new Set());
    setAddedCustom([]);
    setCustomDraft('');
    setCustomError('');
    setAddingCustom(false);
    setSavingConfig(false);
    setSavedSignature('');
    setStep(1);
    setTemplateDownloaded(false);
    seededSignatureRef.current = '';
    autoSaveSignatureRef.current = '';
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || contactFields.isLoading || !collectionOptionalSignature) return;
    if (seededSignatureRef.current === collectionOptionalSignature) return;
    seededSignatureRef.current = collectionOptionalSignature;
    setSelectedKeys(new Set(collectionOptionalKeys));
  }, [
    collectionOptionalKeys,
    collectionOptionalSignature,
    contactFields.isLoading,
    isOpen,
  ]);

  useEffect(() => {
    const shouldScrollToResults =
      Boolean(workflow.fileMeta || workflow.error || workflow.validation) &&
      (workflow.status === IMPORT_STATUSES.PARSING ||
        workflow.status === IMPORT_STATUSES.VALIDATING ||
        workflow.status === IMPORT_STATUSES.NEEDS_ATTENTION ||
        workflow.status === IMPORT_STATUSES.READY_TO_UPLOAD ||
        workflow.status === IMPORT_STATUSES.UPLOADING ||
        workflow.status === IMPORT_STATUSES.PROCESSING ||
        workflow.status === IMPORT_STATUSES.FAILED ||
        workflow.status === IMPORT_STATUSES.COMPLETE);

    if (!shouldScrollToResults || !resultsRef.current) return undefined;

    const frame = window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [
    workflow.status,
    workflow.fileMeta,
    workflow.error,
    workflow.validation,
    workflow.fixSummary,
  ]);

  const busy =
    workflow.status === IMPORT_STATUSES.PARSING ||
    workflow.status === IMPORT_STATUSES.VALIDATING ||
    workflow.status === IMPORT_STATUSES.FIXING ||
    workflow.status === IMPORT_STATUSES.UPLOADING ||
    workflow.status === IMPORT_STATUSES.PROCESSING ||
    addingCustom ||
    savingConfig;

  const handleClose = () => {
    if (busy) return;
    onClose?.();
  };

  const showResults = Boolean(workflow.fileMeta || workflow.error || workflow.validation);

  const toggleField = (field) => {
    if (collectionOptionalKeys.includes(field.key)) return;
    setSelectedKeys((current) => {
      const next = new Set(current);
      if (next.has(field.key)) {
        next.delete(field.key);
        return next;
      }
      if (field.exclusiveWith && collectionOptionalKeys.includes(field.exclusiveWith)) return current;
      next.add(field.key);
      if (field.exclusiveWith) next.delete(field.exclusiveWith);
      return next;
    });
  };

  const addCustomColumn = async () => {
    const label = customDraft.trim();
    const key = normalizeHeaderName(label);
    const known = new Set([
      ...contactFields.standard.map((field) => field.key),
      ...contactFields.recommended.map((field) => field.key),
      ...contactFields.custom.map((field) => field.key),
      ...addedCustom.map((field) => field.key),
    ]);

    if (!key) {
      setCustomError('Enter a column name to save.');
      return;
    }
    if (known.has(key)) {
      setCustomError('That column is already available.');
      return;
    }
    if (!token) {
      setCustomError('Sign in to save a custom column.');
      return;
    }

    setAddingCustom(true);
    setCustomError('');
    try {
      const field = await createCustomContactField(
        { key, label, type: 'string' },
        { token, tokenType },
      );
      setAddedCustom((current) =>
        current.some((item) => item.key === field.key) ? current : [...current, field],
      );
      setSelectedKeys((current) => new Set(current).add(field.key));
      setCustomDraft('');
      rememberContactField(field);
      queryClient.setQueryData(['contact-fields', token || 'guest'], (current) => {
        if (!current) return current;
        const custom = current.custom || [];
        if (custom.some((item) => item.key === field.key)) return current;
        return { ...current, custom: [...custom, field] };
      });
      dispatch(
        notifySuccess(`“${field.label}” was added. Save the configuration so this upload can use it.`, {
          title: 'Column added',
        }),
      );
    } catch (error) {
      setCustomError(error?.message || 'Could not save that column.');
    } finally {
      setAddingCustom(false);
    }
  };

  const handleSaveConfiguration = async ({ automatic = false } = {}) => {
    if (!canSaveConfiguration || savingConfig) return;
    if (!token) {
      dispatch(notifyError('Sign in to save the column configuration.', { title: 'Save failed' }));
      return;
    }

    setSavingConfig(true);
    try {
      await saveContactFieldsConfiguration(
        templateColumns.map((field) => field.id),
        { token, tokenType },
      );
      const savedKeys = templateColumns.map((field) => field.key);
      rememberCollectionColumns(
        collection?.id,
        savedKeys.filter((key) => !STANDARD_FIELD_KEYS.includes(key)),
      );
      rememberConfiguredContactFields(savedKeys);
      queryClient.setQueryData(['contact-fields', token || 'guest'], (current) =>
        current ? markConfiguredContactFields(current, savedKeys) : current,
      );
      const hadFile = Boolean(workflow.fileMeta);
      setSavedSignature(currentSignature);
      setTemplateDownloaded(false);
      if (hadFile) {
        await workflow.reset();
      }
      if (!automatic) setStep(2);
      dispatch(
        notifySuccess(
          automatic
            ? 'The extra columns already used in this collection were applied to this upload.'
            : hadFile
              ? 'Column configuration saved. The previous file was removed. Review the new headings before you upload.'
              : 'Column configuration saved. Review the template headings, then download or continue.',
          { title: automatic ? 'Columns applied' : 'Configuration saved' },
        ),
      );
    } catch (error) {
      dispatch(
        notifyError(error?.message || 'Could not save the column configuration.', {
          title: 'Save failed',
        }),
      );
    } finally {
      setSavingConfig(false);
    }
  };

  useEffect(() => {
    if (!isOpen || contactFields.isLoading || savingConfig || !collectionOptionalSignature) return;
    if (selectedOptionalSignature !== collectionOptionalSignature) return;
    if (seededSignatureRef.current !== collectionOptionalSignature) return;
    if (!collectionOptionalKeys.every((key) => selectedKeys.has(key))) return;
    if (!canSaveConfiguration || autoSaveSignatureRef.current === currentSignature) return;
    autoSaveSignatureRef.current = currentSignature;
    handleSaveConfiguration({ automatic: true });
  }, [
    canSaveConfiguration,
    collectionOptionalKeys,
    collectionOptionalSignature,
    contactFields.isLoading,
    currentSignature,
    isOpen,
    savingConfig,
    selectedKeys,
    selectedOptionalSignature,
  ]);

  const handleDownloadTemplate = () => {
    if (!templateColumns.length) return;
    downloadContactsExcelTemplate(templateColumns);
    setTemplateDownloaded(true);
    dispatch(
      notifySuccess('Template downloaded with the columns you selected.', {
        title: 'Template ready',
      }),
    );
  };

  const maxReachable = !configurationSaved ? 1 : workflow.validation ? 4 : 3;
  const completedSteps = [
    configurationSaved ? 1 : null,
    templateDownloaded ? 2 : null,
    workflow.validation ? 3 : null,
  ].filter((value) => value != null);
  const reviewReady = Boolean(configurationSaved && workflow.canImport);

  useEffect(() => {
    if (step > maxReachable) setStep(maxReachable);
  }, [maxReachable, step]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const goToStep = (next) => {
    if (busy || next < 1 || next > maxReachable || next === step) return;
    setStep(next);
  };

  const submitImport = async () => {
    if (!configurationSaved) {
      dispatch(
        notifyError('Save the column configuration before uploading.', {
          title: 'Configuration required',
        }),
      );
      return;
    }
    try {
      const result = await workflow.importContacts({
        configuredKeys: templateColumns.map((field) => field.key),
      });
      if (!result) return;

      const uploadStatus = String(result?.data?.status || 'completed').toLowerCase();
      if (uploadStatus === 'partial') {
        dispatch(
          notifySuccess(
            result?.message || 'Some contacts imported. Review the upload for failures.',
            { title: 'Import partial' },
          ),
        );
      } else {
        dispatch(
          notifySuccess(result?.message || 'All contacts were imported successfully.', {
            title: 'Import complete',
          }),
        );
      }
      onImported?.(result, workflow.validation);
      onClose?.();
    } catch (error) {
      dispatch(
        notifyError(error?.message || 'Could not import contacts.', {
          title: 'Import failed',
        }),
      );
    }
  };

  const primaryButtonClass =
    'inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(58,16,205,0.28)] transition-colors hover:bg-[#320EB8] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none sm:w-auto';
  const quietButtonClass =
    'inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1354] transition-colors hover:bg-[#F7F8FF] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto';

  return (
    <SlideDrawer
      isOpen={isOpen}
      onClose={handleClose}
      maxWidth="max-w-7xl"
      bodyRef={bodyRef}
      title="Bulk upload contacts"
      subtitle={
        collection?.name
          ? `Import an Excel file into ${collection.name}. Phone numbers must start with 233 and be 12 digits.`
          : 'Import contacts from an Excel template. Phone number is required.'
      }
      footer={
        <div className="space-y-3">
          {step === 1 && showSaveCue ? (
            <UnsavedColumnsCue
              columns={pendingOptional}
              saving={savingConfig}
              disabled={!canSaveConfiguration || savingConfig}
              note={
                missingFieldIds.length
                  ? `Save needs a server id for ${missingFieldIds
                      .map((field) => field.label || field.key)
                      .join(', ')}. Retry loading the field list, then try again.`
                  : ''
              }
              onSave={() => handleSaveConfiguration()}
            />
          ) : null}
          {step === 3 && !workflow.validation ? (
            <p className="text-sm text-[#717171]">Upload a file to unlock review.</p>
          ) : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                disabled={busy}
                className={quietButtonClass}
              >
                Back
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:justify-end">
              {step === 1 && configurationSaved ? (
                <button type="button" onClick={() => goToStep(2)} className={primaryButtonClass}>
                  Continue to template
                </button>
              ) : null}
              {step === 2 ? (
                <>
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    disabled={!templateColumns.length}
                    className={primaryButtonClass}
                  >
                    <Download className="h-4 w-4" strokeWidth={2.5} />
                    Download template
                  </button>
                  <button type="button" onClick={() => goToStep(3)} className={quietButtonClass}>
                    Continue to upload
                  </button>
                </>
              ) : null}
              {step === 3 ? (
                <button
                  type="button"
                  onClick={() => goToStep(4)}
                  disabled={!workflow.validation || busy}
                  className={primaryButtonClass}
                >
                  Review file
                </button>
              ) : null}
              {step === 4 ? (
                <button
                  type="button"
                  onClick={submitImport}
                  disabled={busy || !reviewReady}
                  className={primaryButtonClass}
                >
                  {workflow.status === IMPORT_STATUSES.PROCESSING ? (
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                  ) : workflow.status === IMPORT_STATUSES.UPLOADING ? (
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                  ) : (
                    <Upload className="h-4 w-4" strokeWidth={2.5} />
                  )}
                  {workflow.status === IMPORT_STATUSES.PROCESSING
                    ? 'Processing…'
                    : workflow.status === IMPORT_STATUSES.UPLOADING
                      ? 'Uploading…'
                      : 'Import contacts'}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      }
    >
      <div>
        <div className="sticky top-0 z-20 -mx-5 -mt-5 mb-5 border-b border-[#F0F2F7] bg-white/95 px-5 pb-3 pt-4 backdrop-blur sm:-mx-6 sm:px-6">
          <ImportStepNav
            step={step}
            maxReachable={maxReachable}
            completed={completedSteps}
            onStep={goToStep}
          />
        </div>

        <motion.div
          key={step}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="space-y-5"
        >
          {step === 1 ? (
            <section className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-[#0B1354]">Configure your columns</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#717171]">
                  {collectionOptionalKeys.length
                    ? 'System columns stay in every file. Columns already used in this collection stay selected. Add anything else, then save.'
                    : 'System columns stay in every file. Add recommended or custom columns only if this upload needs them, then save.'}
                </p>
              </div>
              <TemplateFieldPicker
                columns={templateColumns}
                standard={contactFields.standard}
                recommended={contactFields.recommended}
                custom={[
                  ...contactFields.custom,
                  ...addedCustom.filter(
                    (field) => !contactFields.custom.some((item) => item.key === field.key),
                  ),
                ]}
                selectedKeys={selectedKeys}
                lockedKeys={collectionOptionalKeys}
                onToggle={toggleField}
                addedCustom={addedCustom}
                customDraft={customDraft}
                onCustomDraft={(value) => {
                  setCustomDraft(value);
                  setCustomError('');
                }}
                onAddCustom={addCustomColumn}
                addingCustom={addingCustom}
                onRemoveAdded={(key) => {
                  if (collectionOptionalKeys.includes(key)) return;
                  setAddedCustom((current) => current.filter((field) => field.key !== key));
                  setSelectedKeys((current) => {
                    const next = new Set(current);
                    next.delete(key);
                    return next;
                  });
                }}
                customError={customError}
                isLoading={contactFields.isLoading}
                loadError={contactFields.error}
                onRetry={() => contactFields.refetch()}
              />
              <div className="border-t border-[#F0F2F7] pt-5">
                {missingFieldIds.length ? (
                  <p className="mb-3 text-sm text-[#717171]">
                    Save needs a server id for{' '}
                    {missingFieldIds.map((field) => field.label || field.key).join(', ')}. Retry
                    loading the field list, then try again.
                  </p>
                ) : null}
                {configurationSaved ? (
                  <div className="flex gap-2.5 rounded-sm border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" strokeWidth={2} aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-[#047857]">Configuration saved</p>
                      <p className="mt-1 text-sm leading-relaxed text-[#065F46]">
                        Continue to see the spreadsheet headings, then download the template.
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSaveConfiguration()}
                    disabled={!canSaveConfiguration || savingConfig}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-primary px-4 py-3 text-sm font-semibold text-white shadow-[0_4px_16px_rgba(58,16,205,0.28)] transition-colors hover:bg-[#320EB8] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                  >
                    {savingConfig ? (
                      <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                    ) : (
                      <Save className="h-4 w-4" strokeWidth={2.5} />
                    )}
                    {savingConfig ? 'Saving…' : 'Save configuration'}
                  </button>
                )}
                {!configurationSaved && savedSignature && savedSignature !== currentSignature ? (
                  <p className="mt-2 text-sm text-[#854D0E]">
                    Column choices changed. Save again before you leave this step.
                  </p>
                ) : null}
              </div>
            </section>
          ) : null}

          {step === 2 ? (
            <section className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-[#0B1354]">Download the template</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#717171]">
                  This is the heading row your file needs. Download it, or use your own spreadsheet
                  with the same headings.
                </p>
              </div>
              <TemplateSheetPreview columns={templateColumns} lockedKeys={collectionOptionalKeys} />
              {templateDownloaded ? (
                <div className="flex gap-2.5 rounded-sm border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" strokeWidth={2} aria-hidden="true" />
                  <p className="text-sm leading-relaxed text-[#065F46]">
                    Template downloaded. Fill in contacts under the heading row, then continue to upload.
                  </p>
                </div>
              ) : null}
              <div className="flex gap-2.5 rounded-sm border border-[#FACC15] bg-[#FEF9C3] px-3.5 py-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#A16207]" strokeWidth={2} aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#854D0E]">Using your own file</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#713F12]">
                    Columns that are not in this preview are discarded. Add them in Columns and save
                    again before you upload.
                  </p>
                </div>
              </div>
            </section>
          ) : null}

          {step === 3 ? (
            <section className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-[#0B1354]">Upload and validate</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#717171]">
                  Upload the template or your own file. Headings should match the preview. The file
                  is checked here before anything is submitted.
                </p>
              </div>
              <ExcelUploader
                disabled={busy || !configurationSaved}
                fileMeta={workflow.fileMeta}
                onFileSelected={workflow.validateFile}
                onRemoveFile={async () => {
                  await workflow.reset();
                }}
                onRejected={(message) =>
                  dispatch(notifyError(message, { title: 'Unsupported file' }))
                }
              />
              {showResults ? (
                <div ref={resultsRef} className="space-y-5">
                  <ValidationSummary
                    status={workflow.status}
                    progress={workflow.progress}
                    progressMessage={workflow.progressMessage}
                    validation={workflow.validation}
                    fileMeta={workflow.fileMeta}
                    error={workflow.error}
                    fixSummary={workflow.fixSummary}
                  />
                  {workflow.validation ? (
                    <ValidationIssuesTable
                      issues={workflow.issues}
                      issueCounts={workflow.issueCounts}
                      disabled={busy}
                      onRemoveRows={workflow.removeIssueRows}
                      onUpdateRow={workflow.updateIssueRow}
                    />
                  ) : null}
                  {workflow.fileMeta || workflow.validation ? (
                    <ImportActions
                      status={workflow.status}
                      canAutoFix={workflow.canAutoFix}
                      canImport={false}
                      validation={workflow.validation}
                      fileSelected={Boolean(workflow.fileMeta)}
                      busy={busy}
                      showImport={false}
                      onAutoFix={async () => {
                        try {
                          await workflow.autoFix();
                          dispatch(
                            notifySuccess('Safe fixes applied. Review any remaining issues.', {
                              title: 'Automatic fix complete',
                            }),
                          );
                        } catch (error) {
                          dispatch(
                            notifyError(error?.message || 'Could not apply automatic fixes.', {
                              title: 'Fix failed',
                            }),
                          );
                        }
                      }}
                      onDownloadCleaned={async () => {
                        try {
                          await workflow.downloadCleanedExcel();
                          dispatch(
                            notifySuccess('Cleaned Excel file downloaded.', {
                              title: 'Download ready',
                            }),
                          );
                        } catch (error) {
                          dispatch(
                            notifyError(error?.message || 'Could not export cleaned Excel.', {
                              title: 'Download failed',
                            }),
                          );
                        }
                      }}
                      onReupload={async () => {
                        await workflow.reset();
                      }}
                    />
                  ) : null}
                </div>
              ) : null}
            </section>
          ) : null}

          {step === 4 ? (
            <section className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-[#0B1354]">Review and submit</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#717171]">
                  Check the file headings and the first rows, then import the contacts into{' '}
                  {collection?.name || 'this collection'}.
                </p>
              </div>
              {reviewReady ? (
                <div className="flex gap-2.5 rounded-sm border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" strokeWidth={2} aria-hidden="true" />
                  <p className="text-sm leading-relaxed text-[#065F46]">
                    <span className="font-semibold">
                      {(workflow.validation?.validRows || 0).toLocaleString()} contact
                      {workflow.validation?.validRows === 1 ? '' : 's'}
                    </span>{' '}
                    {workflow.validation?.validRows === 1 ? 'is' : 'are'} ready to import
                    {workflow.fileMeta ? ` from ${workflow.fileMeta.name}` : ''}.
                  </p>
                </div>
              ) : (
                <div className="flex gap-2.5 rounded-sm border border-[#FACC15] bg-[#FEF9C3] px-3.5 py-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#A16207]" strokeWidth={2} aria-hidden="true" />
                  <p className="text-sm leading-relaxed text-[#713F12]">
                    This file still needs attention. Go back to Upload, fix the rows, then return here
                    to submit.
                  </p>
                </div>
              )}
              {workflow.status === IMPORT_STATUSES.UPLOADING ||
              workflow.status === IMPORT_STATUSES.PROCESSING ||
              workflow.status === IMPORT_STATUSES.FAILED ? (
                <ValidationSummary
                  status={workflow.status}
                  progress={workflow.progress}
                  progressMessage={workflow.progressMessage}
                  validation={workflow.validation}
                  fileMeta={workflow.fileMeta}
                  error={workflow.error}
                  fixSummary={workflow.fixSummary}
                />
              ) : null}
              {workflow.validation?.headingPreview ? (
                <HeadingPreview preview={workflow.validation.headingPreview} />
              ) : null}
            </section>
          ) : null}
        </motion.div>
      </div>
    </SlideDrawer>
  );
}
