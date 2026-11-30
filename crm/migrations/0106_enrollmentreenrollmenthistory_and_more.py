# Generated manually to introduce the audited re-enrollment workflow.

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone


class Migration(migrations.Migration):

    dependencies = [
        ('crm', '0105_paymentproof'),
    ]

    operations = [
        migrations.AddField(
            model_name='enrollment',
            name='re_enrolled_at',
            field=models.DateTimeField(blank=True, db_index=True, null=True),
        ),
        migrations.AddField(
            model_name='enrollment',
            name='re_enrolled_by',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='re_enrollments_processed',
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AddField(
            model_name='enrollment',
            name='re_enrollment_of',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='replacement_enrollments',
                to='crm.enrollment',
            ),
        ),
        migrations.AlterField(
            model_name='enrollment',
            name='walkin',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='enrollments',
                to='crm.walkin',
            ),
        ),
        migrations.CreateModel(
            name='EnrollmentReenrollmentHistory',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                (
                    'action',
                    models.CharField(
                        choices=[
                            ('update_existing', 'Update Existing Enrollment'),
                            ('create_new', 'Create New Enrollment'),
                        ],
                        max_length=30,
                    ),
                ),
                ('re_enrolled_at', models.DateTimeField(db_index=True, default=django.utils.timezone.now)),
                ('previous_reversed_at', models.DateTimeField(blank=True, null=True)),
                ('previous_reversal_reason', models.TextField(blank=True)),
                ('previous_enrollment_snapshot', models.JSONField(blank=True, default=dict)),
                (
                    'previous_enrollment',
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name='re_enrollment_origin_events',
                        to='crm.enrollment',
                    ),
                ),
                (
                    'previous_reversed_by',
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name='re_enrollment_reversal_snapshots',
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    're_enrolled_by',
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name='re_enrollment_history_entries',
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    'resulting_enrollment',
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name='re_enrollment_events',
                        to='crm.enrollment',
                    ),
                ),
            ],
            options={
                'db_table': 'enrollment_reenrollment_history',
                'ordering': ['-re_enrolled_at', '-id'],
            },
        ),
        migrations.AddIndex(
            model_name='enrollment',
            index=models.Index(fields=['walkin', 'status'], name='enroll_walkin_status_idx'),
        ),
        migrations.AddConstraint(
            model_name='enrollment',
            constraint=models.UniqueConstraint(
                condition=(
                    models.Q(walkin__isnull=False)
                    & models.Q(is_deleted=False)
                    & ~models.Q(status='reversed_to_walkin')
                ),
                fields=('walkin',),
                name='uniq_live_enrollment_walkin',
            ),
        ),
        migrations.AddIndex(
            model_name='enrollmentreenrollmenthistory',
            index=models.Index(fields=['previous_enrollment', 're_enrolled_at'], name='reenroll_prev_time_idx'),
        ),
        migrations.AddIndex(
            model_name='enrollmentreenrollmenthistory',
            index=models.Index(fields=['resulting_enrollment', 're_enrolled_at'], name='reenroll_result_time_idx'),
        ),
    ]
