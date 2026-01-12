from django.urls import path
from . import auth_views, views
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    # --- Auth ---
    path("signup/", auth_views.signup, name="signup"),
    path("me/", views.current_user, name="current_user"),
    path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # --- Subjects ---
    path("subjects/", views.SubjectListCreateView.as_view(), name="subjects"),
    path("subjects/<int:pk>/", views.SubjectDetailView.as_view(), name="subject-detail"),

    # --- Topics ---
    path("subjects/<int:subject_id>/topics/", views.TopicListCreateView.as_view(), name="topics"),
    path("topics/<int:pk>/", views.TopicDetailView.as_view(), name="topic-detail"),

    # --- Study Sessions ---
    path("sessions/", views.StudySessionListCreateView.as_view(), name="sessions"),
    path("sessions/<int:pk>/", views.StudySessionDetailView.as_view(), name="session-detail"),

    # --- Progress ---
    path("progress/", views.ProgressListCreateView.as_view(), name="progress"),
    path("progress/<int:pk>/", views.ProgressDetailView.as_view(), name="progress-detail"),

    # --- Plan ---
    path("plans/", views.PlanListCreateView.as_view(), name="plans"),
    path("plans/<int:pk>/", views.PlanDetailView.as_view(), name="plan-detail"),
    path("plans/clear/", views.clear_plans, name="clear-plans"),

    # --- Generate Plan ---
    path("generate-plan/", views.generate_plan, name="generate-plan"),
]


