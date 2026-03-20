import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // Role type for application-specific roles
  public type CenasRole = {
    #admin;
    #driver;
    #client;
  };

  // Delivery status type
  public type DeliveryStatus = {
    #pending;
    #assigned;
    #inTransit;
    #delivered;
    #cancelled;
  };

  // Driver approval status type
  public type DriverApprovalStatus = {
    #pending;
    #approved;
    #rejected;
  };

  // Location type (Bairros)
  public type Bairro = {
    name : Text;
    province : Text;
  };

  // User profile type
  public type UserProfile = {
    name : Text;
    email : Text;
    phone : Text;
    biNumber : Text;
    role : CenasRole;
    profilePhoto : Storage.ExternalBlob;
  };

  // Driver profile type
  public type DriverProfile = {
    licenseNumber : Text;
    licenseFront : Storage.ExternalBlob;
    licenseBack : Storage.ExternalBlob;
    approvalStatus : DriverApprovalStatus;
  };

  // Delivery type
  public type Delivery = {
    id : Nat;
    clientPrincipal : Principal;
    driverPrincipal : ?Principal;
    origin : Text;
    destination : Text;
    description : Text;
    price : Nat;
    status : DeliveryStatus;
    createdTimestamp : Time.Time;
    updatedTimestamp : Time.Time;
    notes : Text;
  };

  // Global state
  let userProfiles = Map.empty<Principal, UserProfile>();
  let driverProfiles = Map.empty<Principal, DriverProfile>();
  let deliveries = Map.empty<Nat, Delivery>();
  let bairros = Set.empty<Text>();
  var nextDeliveryId : Nat = 0;

  // Initialize with Huambo bairros
  func initializeBairros() : () {
    let initialBairros : [Text] = [
      "Centro da Cidade",
      "Bairro Popular",
      "Santo António",
      "Bairro Académico",
      "Bairro São João",
      "Bairro Liberdade",
      "Camunda",
      "Lalula",
      "Tchivinguiro",
      "Vila Operária",
      "Bairro Calenga",
      "Bairro Ngola Kiluanje",
    ];

    for (bairro in initialBairros.vals()) {
      bairros.add(bairro);
    };
  };

  initializeBairros();

  // Helper function to check if caller is admin
  func requireAdmin(caller : Principal) : () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
  };

  // Helper function to check if caller is a user (not guest)
  func requireUser(caller : Principal) : () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can perform this action");
    };
  };

  // Helper function to get user profile role
  func getUserRole(caller : Principal) : ?CenasRole {
    switch (userProfiles.get(caller)) {
      case (null) { null };
      case (?profile) { ?profile.role };
    };
  };

  // Helper function to check if caller is a driver
  func isDriver(caller : Principal) : Bool {
    switch (getUserRole(caller)) {
      case (?#driver) { true };
      case (_) { false };
    };
  };

  // Helper function to check if caller is a client
  func isClient(caller : Principal) : Bool {
    switch (getUserRole(caller)) {
      case (?#client) { true };
      case (_) { false };
    };
  };

  // Helper function to check if driver is approved
  func isDriverApproved(driver : Principal) : Bool {
    switch (driverProfiles.get(driver)) {
      case (null) { false };
      case (?profile) { profile.approvalStatus == #approved };
    };
  };

  // ===== User Profile Management =====

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    requireUser(caller);
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    requireUser(caller);
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or admin can view all");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    requireUser(caller);
    
    // Validate role assignment
    switch (profile.role) {
      case (#admin) {
        // Only existing admins can set admin role
        if (not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only admins can assign admin role");
        };
      };
      case (#driver) {
        // Driver role requires driver profile
        if (driverProfiles.get(caller) == null) {
          Runtime.trap("Invalid: Driver role requires driver profile to be created first");
        };
      };
      case (#client) {
        // Client role is allowed for any user
      };
    };
    
    userProfiles.add(caller, profile);
  };

  // ===== Bairro Management =====

  public shared ({ caller }) func addBairro(name : Text, province : Text) : async () {
    requireAdmin(caller);
    bairros.add(name);
  };

  public shared ({ caller }) func removeBairro(name : Text) : async () {
    requireAdmin(caller);
    bairros.remove(name);
  };

  public query func getBairros() : async [Text] {
    bairros.toArray();
  };

  // ===== Client Management =====

  public shared ({ caller }) func registerClient(
    name : Text,
    email : Text,
    phone : Text,
    biNumber : Text,
    profilePhoto : Storage.ExternalBlob,
  ) : async () {
    requireUser(caller);
    
    if (userProfiles.containsKey(caller)) {
      Runtime.trap("Profile already exists for this user");
    };

    let profile : UserProfile = {
      name = name;
      email = email;
      phone = phone;
      biNumber = biNumber;
      role = #client;
      profilePhoto = profilePhoto;
    };
    
    userProfiles.add(caller, profile);
  };

  // ===== Driver Management =====

  public shared ({ caller }) func registerDriver(
    name : Text,
    email : Text,
    phone : Text,
    biNumber : Text,
    profilePhoto : Storage.ExternalBlob,
    licenseNumber : Text,
    licenseFront : Storage.ExternalBlob,
    licenseBack : Storage.ExternalBlob,
  ) : async () {
    requireUser(caller);
    
    if (userProfiles.containsKey(caller)) {
      Runtime.trap("Profile already exists for this user");
    };

    let userProfile : UserProfile = {
      name = name;
      email = email;
      phone = phone;
      biNumber = biNumber;
      role = #driver;
      profilePhoto = profilePhoto;
    };

    let driverProfile : DriverProfile = {
      licenseNumber = licenseNumber;
      licenseFront = licenseFront;
      licenseBack = licenseBack;
      approvalStatus = #pending;
    };

    userProfiles.add(caller, userProfile);
    driverProfiles.add(caller, driverProfile);
  };

  public shared ({ caller }) func approveDriver(driverPrincipal : Principal) : async () {
    requireAdmin(caller);
    
    switch (driverProfiles.get(driverPrincipal)) {
      case (null) {
        Runtime.trap("Driver profile not found");
      };
      case (?profile) {
        let updatedProfile : DriverProfile = {
          licenseNumber = profile.licenseNumber;
          licenseFront = profile.licenseFront;
          licenseBack = profile.licenseBack;
          approvalStatus = #approved;
        };
        driverProfiles.add(driverPrincipal, updatedProfile);
      };
    };
  };

  public shared ({ caller }) func rejectDriver(driverPrincipal : Principal) : async () {
    requireAdmin(caller);
    
    switch (driverProfiles.get(driverPrincipal)) {
      case (null) {
        Runtime.trap("Driver profile not found");
      };
      case (?profile) {
        let updatedProfile : DriverProfile = {
          licenseNumber = profile.licenseNumber;
          licenseFront = profile.licenseFront;
          licenseBack = profile.licenseBack;
          approvalStatus = #rejected;
        };
        driverProfiles.add(driverPrincipal, updatedProfile);
      };
    };
  };

  public query ({ caller }) func getDriverProfile(driverPrincipal : Principal) : async ?DriverProfile {
    requireUser(caller);
    
    // Admin can view any driver profile
    // Driver can view their own profile
    // Clients can view approved drivers only
    if (not AccessControl.isAdmin(accessControlState, caller) and caller != driverPrincipal) {
      switch (driverProfiles.get(driverPrincipal)) {
        case (null) { return null };
        case (?profile) {
          if (profile.approvalStatus != #approved) {
            Runtime.trap("Unauthorized: Can only view approved driver profiles");
          };
        };
      };
    };
    
    driverProfiles.get(driverPrincipal);
  };

  public query ({ caller }) func listPendingDrivers() : async [(Principal, DriverProfile)] {
    requireAdmin(caller);
    
    let pending = driverProfiles.toArray().filter(
      func((_, profile)) : Bool {
        profile.approvalStatus == #pending
      }
    );
    pending;
  };

  public query ({ caller }) func listApprovedDrivers() : async [(Principal, UserProfile)] {
    requireUser(caller);
    
    let approvedDriverPrincipals = driverProfiles.toArray().filter(
      func((_, profile)) : Bool {
        profile.approvalStatus == #approved
      }
    );
    
    let result = approvedDriverPrincipals.map(
      func((principal, _)) : ?(Principal, UserProfile) {
        switch (userProfiles.get(principal)) {
          case (null) { null };
          case (?userProfile) { ?(principal, userProfile) };
        };
      }
    ).filter(
      func(maybePair) {
        switch (maybePair) {
          case (null) { false };
          case (_) { true };
        };
      }
    ).map(
      func(maybePair) {
        switch (maybePair) {
          case (?pair) { pair };
          case (null) { Runtime.trap("Unexpected null value") };
        };
      }
    );
    result;
  };

  // ===== Delivery Management =====

  public shared ({ caller }) func createDelivery(
    origin : Text,
    destination : Text,
    description : Text,
    price : Nat,
  ) : async Nat {
    requireUser(caller);
    
    // Only clients can create deliveries
    if (not isClient(caller)) {
      Runtime.trap("Unauthorized: Only clients can create deliveries");
    };

    if (not bairros.contains(origin)) {
      Runtime.trap("Invalid origin bairro");
    };

    if (not bairros.contains(destination)) {
      Runtime.trap("Invalid destination bairro");
    };

    let id = nextDeliveryId;
    let delivery : Delivery = {
      id = id;
      clientPrincipal = caller;
      driverPrincipal = null;
      origin = origin;
      destination = destination;
      description = description;
      price = price;
      status = #pending;
      createdTimestamp = Time.now();
      updatedTimestamp = Time.now();
      notes = "";
    };

    deliveries.add(id, delivery);
    nextDeliveryId += 1;
    id;
  };

  public shared ({ caller }) func assignDeliveryToDriver(deliveryId : Nat, driverPrincipal : Principal) : async () {
    requireAdmin(caller);

    switch (deliveries.get(deliveryId)) {
      case (null) {
        Runtime.trap("Delivery not found");
      };
      case (?delivery) {
        // Verify driver exists and is approved
        if (not isDriverApproved(driverPrincipal)) {
          Runtime.trap("Driver is not approved");
        };

        if (delivery.status != #pending) {
          Runtime.trap("Can only assign pending deliveries");
        };

        let updatedDelivery : Delivery = {
          id = delivery.id;
          clientPrincipal = delivery.clientPrincipal;
          driverPrincipal = ?driverPrincipal;
          origin = delivery.origin;
          destination = delivery.destination;
          description = delivery.description;
          price = delivery.price;
          status = #assigned;
          createdTimestamp = delivery.createdTimestamp;
          updatedTimestamp = Time.now();
          notes = delivery.notes;
        };

        deliveries.add(deliveryId, updatedDelivery);
      };
    };
  };

  public shared ({ caller }) func updateDeliveryStatus(deliveryId : Nat, newStatus : DeliveryStatus, notes : Text) : async () {
    requireUser(caller);

    switch (deliveries.get(deliveryId)) {
      case (null) {
        Runtime.trap("Delivery not found");
      };
      case (?delivery) {
        // Only assigned driver can update status
        switch (delivery.driverPrincipal) {
          case (null) {
            Runtime.trap("Delivery has no assigned driver");
          };
          case (?assignedDriver) {
            if (caller != assignedDriver) {
              Runtime.trap("Unauthorized: Only the assigned driver can update delivery status");
            };
          };
        };

        // Validate status transitions
        switch (delivery.status, newStatus) {
          case (#assigned, #inTransit) {};
          case (#inTransit, #delivered) {};
          case (_) {
            Runtime.trap("Invalid status transition");
          };
        };

        let updatedDelivery : Delivery = {
          id = delivery.id;
          clientPrincipal = delivery.clientPrincipal;
          driverPrincipal = delivery.driverPrincipal;
          origin = delivery.origin;
          destination = delivery.destination;
          description = delivery.description;
          price = delivery.price;
          status = newStatus;
          createdTimestamp = delivery.createdTimestamp;
          updatedTimestamp = Time.now();
          notes = notes;
        };

        deliveries.add(deliveryId, updatedDelivery);
      };
    };
  };

  public shared ({ caller }) func cancelDelivery(deliveryId : Nat) : async () {
    requireAdmin(caller);

    switch (deliveries.get(deliveryId)) {
      case (null) {
        Runtime.trap("Delivery not found");
      };
      case (?delivery) {
        if (delivery.status == #delivered or delivery.status == #cancelled) {
          Runtime.trap("Cannot cancel delivered or already cancelled delivery");
        };

        let updatedDelivery : Delivery = {
          id = delivery.id;
          clientPrincipal = delivery.clientPrincipal;
          driverPrincipal = delivery.driverPrincipal;
          origin = delivery.origin;
          destination = delivery.destination;
          description = delivery.description;
          price = delivery.price;
          status = #cancelled;
          createdTimestamp = delivery.createdTimestamp;
          updatedTimestamp = Time.now();
          notes = delivery.notes;
        };

        deliveries.add(deliveryId, updatedDelivery);
      };
    };
  };

  public query ({ caller }) func getDelivery(deliveryId : Nat) : async ?Delivery {
    requireUser(caller);

    switch (deliveries.get(deliveryId)) {
      case (null) { null };
      case (?delivery) {
        // Admin can view any delivery
        if (AccessControl.isAdmin(accessControlState, caller)) {
          return ?delivery;
        };

        // Client can view their own deliveries
        if (delivery.clientPrincipal == caller) {
          return ?delivery;
        };

        // Driver can view assigned deliveries
        switch (delivery.driverPrincipal) {
          case (?driver) {
            if (driver == caller) {
              return ?delivery;
            };
          };
          case (null) {};
        };

        Runtime.trap("Unauthorized: Can only view your own deliveries");
      };
    };
  };

  public query ({ caller }) func listMyDeliveries() : async [Delivery] {
    requireUser(caller);

    let myDeliveries = deliveries.toArray().filter(
      func((_, delivery)) : Bool {
        // Client's deliveries
        if (delivery.clientPrincipal == caller) {
          return true;
        };
        // Driver's assigned deliveries
        switch (delivery.driverPrincipal) {
          case (?driver) { driver == caller };
          case (null) { false };
        };
      }
    );

    myDeliveries.map<(Nat, Delivery), Delivery>(func((_, delivery)) : Delivery { delivery });
  };

  public query ({ caller }) func listAllDeliveries() : async [Delivery] {
    requireAdmin(caller);
    
    deliveries.toArray().map<(Nat, Delivery), Delivery>(
      func((_, delivery)) : Delivery { delivery }
    );
  };

  public query ({ caller }) func listDeliveriesByStatus(status : DeliveryStatus) : async [Delivery] {
    requireUser(caller);

    let filtered = deliveries.toArray().filter(
      func((_, delivery)) : Bool {
        if (delivery.status != status) {
          return false;
        };

        // Admin can see all
        if (AccessControl.isAdmin(accessControlState, caller)) {
          return true;
        };

        // Users can only see their own deliveries
        if (delivery.clientPrincipal == caller) {
          return true;
        };

        switch (delivery.driverPrincipal) {
          case (?driver) { driver == caller };
          case (null) { false };
        };
      }
    );

    filtered.map<(Nat, Delivery), Delivery>(func((_, delivery)) : Delivery { delivery });
  };

  public query ({ caller }) func listAvailableDeliveries() : async [Delivery] {
    requireUser(caller);

    // Only approved drivers can see available deliveries
    if (not isDriverApproved(caller)) {
      Runtime.trap("Unauthorized: Only approved drivers can view available deliveries");
    };

    let available = deliveries.toArray().filter(
      func((_, delivery)) : Bool {
        delivery.status == #pending
      }
    );

    available.map<(Nat, Delivery), Delivery>(func((_, delivery)) : Delivery { delivery });
  };
};
