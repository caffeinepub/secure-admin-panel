import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  type ContentItem = {
    id : Nat;
    title : Text;
    body : Text;
    createdAt : Int;
  };

  type UserEntry = {
    id : Nat;
    principal : Text;
    visitedAt : Int;
  };

  module ContentItem {
    public func compareByCreatedAt(item1 : ContentItem, item2 : ContentItem) : Order.Order {
      if (item1.createdAt < item2.createdAt) { return #less };
      if (item1.createdAt > item2.createdAt) { return #greater };
      #equal;
    };
  };

  var contentIdCounter = 0;
  var visitsIdCounter = 0;
  var adminAssigned = false;

  let content = List.empty<ContentItem>();
  let visits = List.empty<UserEntry>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Content functions - Admin only
  public shared ({ caller }) func addContent(title : Text, body : Text) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add content");
    };

    contentIdCounter += 1;
    let newContent : ContentItem = {
      id = contentIdCounter;
      title;
      body;
      createdAt = Time.now();
    };
    content.add(newContent);
    contentIdCounter;
  };

  // Public access - anyone can view content
  public query ({ caller }) func getContent() : async [ContentItem] {
    let items = content.toArray();
    items.sort(ContentItem.compareByCreatedAt);
  };

  public shared ({ caller }) func updateContent(id : Nat, title : Text, body : Text) : async Bool {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update content");
    };

    let mappedContent = content.map<ContentItem, ContentItem>(
      func(item) {
        if (item.id == id) {
          {
            id;
            title;
            body;
            createdAt = Time.now();
          };
        } else {
          item;
        };
      }
    );

    if (mappedContent.toArray().any(func(item) { item.id == id })) {
      content.clear();
      content.addAll(mappedContent.values());
      true;
    } else {
      false;
    };
  };

  public shared ({ caller }) func deleteContent(id : Nat) : async Bool {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete content");
    };

    let filteredContent = content.filter(func(item) { item.id != id });

    if (filteredContent.size() < content.size()) {
      content.clear();
      content.addAll(filteredContent.values());
      true;
    } else {
      false;
    };
  };

  public shared ({ caller }) func clearAllContent() : async Bool {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can clear all content");
    };

    content.clear();
    true;
  };

  public shared ({ caller }) func recordVisit(principal : Text) : async () {
    let callerText = caller.toText();
    if (principal != callerText) {
      Runtime.trap("Unauthorized: Can only record your own visit");
    };

    visitsIdCounter += 1;
    let newEntry : UserEntry = {
      id = visitsIdCounter;
      principal;
      visitedAt = Time.now();
    };
    visits.add(newEntry);
  };

  public query ({ caller }) func getUsers() : async [UserEntry] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view users");
    };

    visits.toArray();
  };

  public query ({ caller }) func getStats() : async {
    totalContent : Nat;
    totalUsers : Nat;
  } {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view stats");
    };

    {
      totalContent = content.size();
      totalUsers = visits.size();
    };
  };
};
