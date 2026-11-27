// import {
//   keepPreviousData,
//   useMutation,
//   useQuery,
//   useQueryClient,
// } from "@tanstack/react-query";

// import {
//     createStudent,
//   getStudents,
// } from "../api/students.api";

// import type {
//   StudentListQuery,
// } from "../types/student.types";

// export function useStudents(
//   params: StudentListQuery,
// ) {
//   return useQuery({
//     queryKey: ["students", params],
//     queryFn: () => getStudents(params),
//     placeholderData: keepPreviousData,
//   });
// }

// export function useStudent(
//   studentId: string,
// ) {
//   return useQuery({
//     queryKey: ["students", studentId],
//     queryFn: () => getStudentById(studentId),
//     enabled: Boolean(studentId),
//   });
// }



// export function useCreateStudent() {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: createStudent,

//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["students"],
//       });
//     },
//   });
// }