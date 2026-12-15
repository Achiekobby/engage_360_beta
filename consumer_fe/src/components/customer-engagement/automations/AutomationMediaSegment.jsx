import { useState } from 'react';
import { useFormikContext } from 'formik';
import { clsx } from 'clsx';
import { CloudUpload, Info, Loader2 } from 'lucide-react';
import {
  ATTACHMENT_SIZE_GUIDES,
  ATTACHMENT_TYPE_OPTIONS,
  OFFER_VISUAL_OPTIONS,
} from './settingsData';
import { useSettingsKindCopy } from './settingsKindContext';
import { SettingsFieldError, SettingsLabel } from './AutomationSettingsFields';
import MediaTypeCards from './MediaTypeCards';
import UploadMediaPreview from './UploadMediaPreview';
import { emptyMediaFields } from '../../../services/customer-engagement/automationMedia';
import { useAppDispatch } from '../../../store/hooks';
import { notifyError, notifySuccess } from '../../../utils/toast';

const ACCEPT_BY_TYPE = {
  image: 'image/png,image/jpeg,image/webp',
  video: 'video/mp4,video/quicktime',
  gif: 'image/gif',
};

/** Checks a file against the size guide before it is sent, so obvious rejects never hit the API. */
function validateFile(file, guide) {
  if (guide.acceptMimes?.length && !guide.acceptMimes.includes(file.type)) {
    return `Unsupported file type. Use ${guide.formats}.`;
  }
  if (guide.maxBytes && file.size > guide.maxBytes) {
    return `File is too large. The limit is ${guide.maxSize}.`;
  }
  return '';
}

function MediaSlot({ slot, label, help, attachmentType, media }) {
  const { values, setFieldValue } = useFormikContext();
  const dispatch = useAppDispatch();
  const [busy, setBusy] = useState(null); // 'upload' | 'remove' | null
  const [localError, setLocalError] = useState('');

  const inputId = `media-${slot}`;
  const guide = ATTACHMENT_SIZE_GUIDES[attachmentType] || ATTACHMENT_SIZE_GUIDES.image;
  const previewUrl = values[`${slot}PreviewUrl`];

  const applyFields = (fields) =>
    Object.entries(fields).forEach(([key, value]) => setFieldValue(key, value, false));

  const handleFile = async (file) => {
    if (!file) return;
    const problem = validateFile(file, guide);
    setLocalError(problem);
    if (problem) return;

    setBusy('upload');
    try {
      applyFields(await media.upload.mutateAsync({ slot, file }));
      dispatch(notifySuccess(`${label} uploaded.`));
    } catch (error) {
      setLocalError(error.message || 'Upload failed. Please try again.');
      dispatch(notifyError(error.message || 'Upload failed. Please try again.'));
    } finally {
      setBusy(null);
    }
  };

  const handleRemove = async () => {
    setBusy('remove');
    setLocalError('');
    try {
      await media.remove.mutateAsync({ slot });
      applyFields(emptyMediaFields(slot));
      dispatch(notifySuccess(`${label} removed.`));
    } catch (error) {
      dispatch(notifyError(error.message || 'Could not remove the file. Please try again.'));
    } finally {
      setBusy(null);
    }
  };

  const onInputChange = (event) => {
    handleFile(event.target.files?.[0]);
    event.target.value = '';
  };

  return (
    <div>
      <SettingsLabel htmlFor={inputId} optional help={help}>
        {label}
      </SettingsLabel>
      <p className="mb-3 text-xs text-[#717171]">
        Recommended {guide.dimensions} · Max {guide.maxSize} · {guide.formats}
      </p>

      <div className="relative" aria-busy={busy !== null}>
        {previewUrl ? (
          <UploadMediaPreview
            previewUrl={previewUrl}
            fileName={values[`${slot}Name`]}
            fileSizeLabel={values[`${slot}FileSize`]}
            fileBytes={values[`${slot}FileBytes`] || 0}
            mimeType={slot === 'attachment' ? values.attachmentMimeType : ''}
            attachmentType={attachmentType}
            replaceInputId={inputId}
            onRemove={handleRemove}
          />
        ) : (
          <label
            htmlFor={inputId}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              handleFile(event.dataTransfer.files?.[0]);
            }}
            className={clsx(
              'flex min-h-[10rem] cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed px-4 py-6 text-center transition-colors',
              localError
                ? 'border-[#E5484D] bg-[#FFF5F5]'
                : 'border-[#D4D8E4] bg-[#FAFBFC] hover:border-primary/35 hover:bg-[#F7F8FF]',
            )}
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#EDE8F8] text-primary">
              <CloudUpload className="h-5 w-5" strokeWidth={2} />
            </span>
            <p className="mt-3 text-sm font-semibold text-[#0B1354]">Click to upload or drag a file here</p>
            <p className="mt-1 text-xs text-[#717171]">{guide.formats}</p>
          </label>
        )}

        <input
          id={inputId}
          type="file"
          accept={ACCEPT_BY_TYPE[attachmentType] || ACCEPT_BY_TYPE.image}
          className="sr-only"
          disabled={busy !== null}
          onChange={onInputChange}
        />

        {busy ? (
          <div
            role="status"
            className="absolute inset-0 flex items-center justify-center gap-2 rounded-sm bg-white/80 text-sm font-semibold text-primary"
          >
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.25} />
            {busy === 'upload' ? 'Uploading…' : 'Removing…'}
          </div>
        ) : null}
      </div>

      {localError ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-[#E5484D]">
          {localError}
        </p>
      ) : null}
      <SettingsFieldError name={`${slot}Name`} />
    </div>
  );
}

export default function AutomationMediaSegment({ media }) {
  const { values, setFieldValue } = useFormikContext();
  const { help } = useSettingsKindCopy();
  const isAttachmentOnly = values.offerSetup === 'attachment-only';

  if (values.offerSetup === 'message-only') {
    return (
      <div className="rounded-sm border border-dashed border-[#D4D8E4] bg-[#FAFBFC] px-5 py-8 text-center">
        <p className="text-sm font-semibold text-[#0B1354]">This set-up sends text only</p>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-[#717171]">
          Switch the offer set-up to “Offer” or “Attachment only” to add a banner or attachment.
        </p>
      </div>
    );
  }

  const attachmentType = isAttachmentOnly
    ? values.attachmentType || 'image'
    : ATTACHMENT_SIZE_GUIDES[values.offerVisual]
      ? values.offerVisual
      : 'image';

  return (
    <div className="space-y-6">
      <p className="flex items-start gap-2 rounded-sm border border-[#EDE8F8] bg-[#F7F8FF] px-3 py-2.5 text-xs leading-relaxed text-[#5B5F7B]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={2.25} />
        Files are saved as soon as they upload. You don’t need to press Save for them.
      </p>

      {isAttachmentOnly ? (
        <MediaTypeCards
          label="Attachment type"
          help={help.attachmentType}
          options={ATTACHMENT_TYPE_OPTIONS}
          value={attachmentType}
          onChange={(next) => setFieldValue('attachmentType', next)}
          errorName="attachmentType"
          centered={false}
        />
      ) : (
        <>
          <MediaSlot
            slot="banner"
            label="Banner"
            help={help.bannerName}
            attachmentType="image"
            media={media}
          />
          <MediaTypeCards
            label="Offer Visual"
            help={help.offerVisual}
            options={OFFER_VISUAL_OPTIONS}
            value={values.offerVisual || 'image'}
            onChange={(next) => setFieldValue('offerVisual', next)}
            errorName="offerVisual"
            centered={false}
          />
        </>
      )}

      {values.offerVisual === 'none' && !isAttachmentOnly ? null : (
      <MediaSlot
        slot="attachment"
        label="Attachment"
        help={isAttachmentOnly ? help.attachmentUpload : help.attachmentName}
        attachmentType={attachmentType}
        media={media}
      />
      )}
    </div>
  );
}
