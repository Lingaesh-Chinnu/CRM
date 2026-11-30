import { apiErrorMessage } from './apiErrors.js'

export const REENROLLMENT_ACTIONS = {
  UPDATE_EXISTING: 'update_existing',
  CREATE_NEW: 'create_new',
}

export function conversionFailureMessage(error) {
  const message = apiErrorMessage(error, 'Failed to convert walk-in to enrollment.')
  const status = error?.response?.status
  return status ? `HTTP ${status}: ${message}` : message
}

export function reEnrollmentChoiceFromError(error) {
  const data = error?.response?.data || error || {}
  if (data.code !== 're_enrollment_choice_required') return null
  const reversedEnrollments = Array.isArray(data.reversed_enrollments)
    ? data.reversed_enrollments
    : []
  return {
    prompt: data.detail || 'Previous enrollment found. How would you like to proceed?',
    reversedEnrollments,
    selectedEnrollmentId: reversedEnrollments.length === 1
      ? String(reversedEnrollments[0].id)
      : '',
  }
}

export function reEnrollmentPayload(payload, action, reversedEnrollmentId) {
  return {
    ...payload,
    re_enrollment_action: action,
    reversed_enrollment_id: Number(reversedEnrollmentId),
  }
}
