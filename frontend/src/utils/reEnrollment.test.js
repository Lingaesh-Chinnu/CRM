import assert from 'node:assert/strict'
import test from 'node:test'
import {
  REENROLLMENT_ACTIONS,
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
