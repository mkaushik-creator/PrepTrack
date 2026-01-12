from django.db import models
from django.contrib.auth.models import User


class Subject(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='subjects')
    name = models.CharField(max_length=200)

    def __str__(self):
        return self.name


class Topic(models.Model):
    DIFFICULTY_CHOICES = [
        ("Easy", "Easy"),
        ("Medium", "Medium"),
        ("Hard", "Hard"),
    ]
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='topics')
    title = models.CharField(max_length=255)
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES)
    estimated_hours = models.FloatField(default=1.0)

    def __str__(self):
        return f"{self.title} ({self.subject.name})"


class StudySession(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('completed', 'Completed')
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sessions")
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='sessions')
    date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')

    @property
    def subject(self):
        """Easily access the subject of this session's topic"""
        return self.topic.subject

    def __str__(self):
        return f"{self.topic.title} on {self.date} ({self.status})"


class Progress(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    completed_sessions = models.IntegerField(default=0)
    total_sessions = models.IntegerField(default=0)

    def __str__(self):
        return f"Progress of {self.user.username}: {self.completed_sessions}/{self.total_sessions}"


class Plan(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="plans")
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name="plans")
    date = models.DateField()
    hours = models.PositiveIntegerField(default=1)
    task = models.CharField(max_length=255, blank=True)
    completed = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.subject.name} on {self.date} ({self.hours} hrs)"


