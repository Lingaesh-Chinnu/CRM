import assert from 'node:assert/strict'
import test from 'node:test'
import {
  REENROLLMENT_ACTIONS,
  conversionFailureMessage,
  reEnrollmentChoiceFromError,
  reEnrollmentPayload,
} from './reEnrollment.js'

test('opens a re-enrollment choice only for the backend choice response', () => {
  const choice = reEnrollmentChoiceFromError({
    code: 're_enrollment_choice_required',
    reversed_enrollments: [{ id: 41, course_name: 'Python' }],
  })

  assert.equal(choice.selectedEnrollmentId, '41')
  assert.equal(choice.reversedEnrollments[0].course_name, 'Python')
  assert.equal(reEnrollmentChoiceFromError({ code: 'active_enrollment_exists' }), null)
})

test('requires an explicit selection when several reversed enrollments are available', () => {
  const choice = reEnrollmentChoiceFromError({
    code: 're_enrollment_choice_required',
    reversed_enrollments: [{ id: 41 }, { id: 52 }],
  })

  assert.equal(choice.selectedEnrollmentId, '')
})

test('adds the explicit selected action to a conversion request', () => {
  assert.deepEqual(
    reEnrollmentPayload({ course: 7, enrollment_date: '2026-11-30' }, REENROLLMENT_ACTIONS.CREATE_NEW, '41'),
    {
      course: 7,
      enrollment_date: '2026-11-30',
      re_enrollment_action: 'create_new',
      reversed_enrollment_id: 41,
    },
  )
})

test('shows the HTTP status and backend validation response', () => {
  assert.equal(conversionFailureMessage({
    response: { status: 400, data: { course: ['Select a valid course.'] } },
  }), 'HTTP 400: course: Select a valid course.')
  assert.equal(conversionFailureMessage({
    response: { status: 500, data: '<!doctype html><title>Server Error (500)</title>' },
  }), 'HTTP 500: The server returned an error. Please try again later.')
})
