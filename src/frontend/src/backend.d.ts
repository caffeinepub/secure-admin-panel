import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserEntry {
    id: bigint;
    principal: string;
    visitedAt: bigint;
}
export interface UserProfile {
    name: string;
}
export interface ContentItem {
    id: bigint;
    title: string;
    body: string;
    createdAt: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addContent(title: string, body: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearAllContent(): Promise<boolean>;
    deleteContent(id: bigint): Promise<boolean>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getContent(): Promise<Array<ContentItem>>;
    getStats(): Promise<{
        totalUsers: bigint;
        totalContent: bigint;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUsers(): Promise<Array<UserEntry>>;
    isCallerAdmin(): Promise<boolean>;
    recordVisit(principal: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateContent(id: bigint, title: string, body: string): Promise<boolean>;
}
