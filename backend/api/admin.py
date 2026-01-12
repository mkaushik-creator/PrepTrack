from django.contrib import admin
from .models import Subject, Topic, StudySession, Progress


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'user')
    list_filter = ('user',)
    search_fields = ('name', 'user__username')


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'subject', 'difficulty', 'estimated_hours')
    list_filter = ('subject', 'difficulty')
    search_fields = ('title', 'subject__name')


@admin.register(StudySession)
class StudySessionAdmin(admin.ModelAdmin):
    list_display = ('id', 'topic', 'date', 'status')
    list_filter = ('status', 'date', 'topic__subject')
    search_fields = ('topic__title',)


@admin.register(Progress)
class ProgressAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'completed_sessions', 'total_sessions')
    search_fields = ('user__username',)



