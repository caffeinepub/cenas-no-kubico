import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface DriverProfile {
    licenseFront: ExternalBlob;
    approvalStatus: DriverApprovalStatus;
    licenseBack: ExternalBlob;
    licenseNumber: string;
}
export type Time = bigint;
export interface Delivery {
    id: bigint;
    status: DeliveryStatus;
    destination: string;
    origin: string;
    description: string;
    clientPrincipal: Principal;
    notes: string;
    createdTimestamp: Time;
    updatedTimestamp: Time;
    price: bigint;
    driverPrincipal?: Principal;
}
export interface UserProfile {
    name: string;
    profilePhoto: ExternalBlob;
    role: CenasRole;
    email: string;
    phone: string;
    biNumber: string;
}
export enum CenasRole {
    client = "client",
    admin = "admin",
    driver = "driver"
}
export enum DeliveryStatus {
    assigned = "assigned",
    cancelled = "cancelled",
    pending = "pending",
    inTransit = "inTransit",
    delivered = "delivered"
}
export enum DriverApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBairro(name: string, province: string): Promise<void>;
    approveDriver(driverPrincipal: Principal): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignDeliveryToDriver(deliveryId: bigint, driverPrincipal: Principal): Promise<void>;
    cancelDelivery(deliveryId: bigint): Promise<void>;
    createDelivery(origin: string, destination: string, description: string, price: bigint): Promise<bigint>;
    getBairros(): Promise<Array<string>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDelivery(deliveryId: bigint): Promise<Delivery | null>;
    getDriverProfile(driverPrincipal: Principal): Promise<DriverProfile | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listAllDeliveries(): Promise<Array<Delivery>>;
    listApprovedDrivers(): Promise<Array<[Principal, UserProfile]>>;
    listAvailableDeliveries(): Promise<Array<Delivery>>;
    listDeliveriesByStatus(status: DeliveryStatus): Promise<Array<Delivery>>;
    listMyDeliveries(): Promise<Array<Delivery>>;
    listPendingDrivers(): Promise<Array<[Principal, DriverProfile]>>;
    registerClient(name: string, email: string, phone: string, biNumber: string, profilePhoto: ExternalBlob): Promise<void>;
    registerDriver(name: string, email: string, phone: string, biNumber: string, profilePhoto: ExternalBlob, licenseNumber: string, licenseFront: ExternalBlob, licenseBack: ExternalBlob): Promise<void>;
    rejectDriver(driverPrincipal: Principal): Promise<void>;
    removeBairro(name: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateDeliveryStatus(deliveryId: bigint, newStatus: DeliveryStatus, notes: string): Promise<void>;
}
