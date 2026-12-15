
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem("token");

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return headers;
  },
});

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: [
    "Auth",
    "Dashboard",
    "Applications",
    "Skills",
    "Goals",
    "Interviews",
    "Activities",
  ],
  endpoints: (builder) => ({
    // Authentication
    register: builder.mutation({
      query: (userData) => ({
        url: "/auth/register",
        method: "POST",
        body: userData,
      }),
    }),

    login: builder.mutation({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
    }),

    getMe: builder.query({
      query: () => "/auth/me",
      providesTags: ["Auth"],
    }),

    // Dashboard
    getDashboard: builder.query({
      query: () => "/dashboard",
      providesTags: ["Dashboard"],
    }),

    // Applications
    getApplications: builder.query({
      query: (params = {}) => ({
        url: "/applications",
        params,
      }),
      providesTags: ["Applications"],
    }),

    createApplication: builder.mutation({
      query: (data) => ({
        url: "/applications",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Applications", "Dashboard"],
    }),

    updateApplication: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/applications/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Applications", "Dashboard"],
    }),

    deleteApplication: builder.mutation({
      query: (id) => ({
        url: `/applications/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Applications", "Dashboard"],
    }),

    // Skills
    getSkills: builder.query({
      query: () => "/skills",
      providesTags: ["Skills"],
    }),

    createSkill: builder.mutation({
      query: (data) => ({
        url: "/skills",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Skills"],
    }),

    updateSkill: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/skills/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Skills"],
    }),

    deleteSkill: builder.mutation({
      query: (id) => ({
        url: `/skills/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Skills"],
    }),

    // Career goals
    getGoals: builder.query({
      query: () => "/goals",
      providesTags: ["Goals"],
    }),

    createGoal: builder.mutation({
      query: (data) => ({
        url: "/goals",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Goals"],
    }),

    updateGoal: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/goals/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Goals"],
    }),

    deleteGoal: builder.mutation({
      query: (id) => ({
        url: `/goals/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Goals"],
    }),

    addGoalTask: builder.mutation({
      query: ({ goalId, ...data }) => ({
        url: `/goals/${goalId}/tasks`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Goals"],
    }),

    updateGoalTask: builder.mutation({
      query: ({ goalId, taskId, ...data }) => ({
        url: `/goals/${goalId}/tasks/${taskId}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Goals"],
    }),

    deleteGoalTask: builder.mutation({
      query: ({ goalId, taskId }) => ({
        url: `/goals/${goalId}/tasks/${taskId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Goals"],
    }),

    // Interviews
    getInterviews: builder.query({
      query: () => "/interviews",
      providesTags: ["Interviews"],
    }),

    createInterview: builder.mutation({
      query: (data) => ({
        url: "/interviews",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Interviews", "Dashboard"],
    }),

    updateInterview: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/interviews/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Interviews", "Dashboard"],
    }),

    deleteInterview: builder.mutation({
      query: (id) => ({
        url: `/interviews/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Interviews", "Dashboard"],
    }),

    // Activities
    getActivities: builder.query({
      query: () => "/activities",
      providesTags: ["Activities"],
    }),

    createActivity: builder.mutation({
      query: (data) => ({
        url: "/activities",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Activities", "Dashboard"],
    }),

    updateActivity: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/activities/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Activities", "Dashboard"],
    }),

    deleteActivity: builder.mutation({
      query: (id) => ({
        url: `/activities/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Activities", "Dashboard"],
    }),

    // Admin
    getAdminDashboard: builder.query({
      query: () => "/admin/dashboard",
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useGetMeQuery,
  useGetDashboardQuery,
  useGetApplicationsQuery,
  useCreateApplicationMutation,
  useUpdateApplicationMutation,
  useDeleteApplicationMutation,
  useGetSkillsQuery,
  useCreateSkillMutation,
  useUpdateSkillMutation,
  useDeleteSkillMutation,
  useGetGoalsQuery,
  useCreateGoalMutation,
  useUpdateGoalMutation,
  useDeleteGoalMutation,
  useAddGoalTaskMutation,
  useUpdateGoalTaskMutation,
  useDeleteGoalTaskMutation,
  useGetInterviewsQuery,
  useCreateInterviewMutation,
  useUpdateInterviewMutation,
  useDeleteInterviewMutation,
  useGetActivitiesQuery,
  useCreateActivityMutation,
  useUpdateActivityMutation,
  useDeleteActivityMutation,
  useGetAdminDashboardQuery,
} = apiSlice;
