import { supabase } from './supabase';
import { extractPdfText } from './pdf';

export type ResumeSourceMode = 'linkedin' | 'pdf' | 'builder';

export interface ProfileResumeInput {
  userId: string;
  fullName?: string;
  targetRole?: string;
  linkedinUrl?: string;
  lgpdConsent?: boolean;
  mode: ResumeSourceMode;
  pdfFile?: File | null;
  builderText?: string;
  builderTitle?: string;
}

export async function saveProfileAndResume(input: ProfileResumeInput) {
  const cleanLinkedin = input.linkedinUrl?.trim() || null;
  const cleanRole = input.targetRole?.trim() || null;
  const cleanName = input.fullName?.trim() || null;

  let activeResumeId: string | null = null;
  let extractedText = '';

  if (input.mode === 'pdf' && input.pdfFile) {
    extractedText = await extractPdfText(input.pdfFile);

    const safeName = input.pdfFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${input.userId}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(filePath, input.pdfFile, {
        contentType: 'application/pdf',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: inserted, error: insertError } = await supabase
      .from('resumes')
      .insert({
        user_id: input.userId,
        file_name: input.pdfFile.name,
        file_path: filePath,
        extracted_text: extractedText,
      })
      .select('id')
      .single();

    if (insertError) throw insertError;
    activeResumeId = inserted.id;
  }

  if (input.mode === 'builder' && input.builderText?.trim()) {
    extractedText = input.builderText.trim();
    const fileName = `${(input.builderTitle || 'curriculo-nisia').trim()}.txt`;

    const { data: inserted, error: insertError } = await supabase
      .from('resumes')
      .insert({
        user_id: input.userId,
        file_name: fileName,
        file_path: `${input.userId}/builder-${Date.now()}.txt`,
        extracted_text: extractedText,
      })
      .select('id')
      .single();

    if (insertError) throw insertError;
    activeResumeId = inserted.id;
  }

  const profilePatch: Record<string, unknown> = {
    id: input.userId,
    full_name: cleanName,
    target_role: cleanRole,
    linkedin_url: cleanLinkedin,
    updated_at: new Date().toISOString(),
  };

  if (activeResumeId) {
    profilePatch.active_resume_id = activeResumeId;
  }
  if (input.lgpdConsent) {
    profilePatch.lgpd_consent_at = new Date().toISOString();
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .upsert(profilePatch, { onConflict: 'id' });

  if (profileError) throw profileError;

  return { activeResumeId, extractedText };
}