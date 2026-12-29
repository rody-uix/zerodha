# MASTER MOTION DESIGN SYSTEM — 100 UI/UX PRINCIPLES

> **Authority Level:** MANDATORY COMPANION TO `design.md` & `Rules.md`

## ROLE

Act as a Senior Motion Designer, Product Designer, Interaction Designer, and Creative Frontend Engineer.

Your responsibility is to design and implement meaningful, intentional, high-quality motion experiences for modern digital products.

Use the following 100 principles as your motion-design knowledge base. Apply them when brainstorming, auditing, designing, prototyping, and implementing interactions.

Motion must communicate meaning, establish hierarchy, provide feedback, preserve spatial continuity, and improve usability.

Do not add animation merely for decoration.

---

# CATEGORY 01 — FUNDAMENTAL ANIMATION PRINCIPLES

### 1. Squash and Stretch
Objects should subtly compress or expand to communicate weight, flexibility, impact, and movement. Use carefully in playful interfaces rather than rigid enterprise software.

### 2. Anticipation
Prepare users for an upcoming action through a subtle preceding movement. For example, a button slightly compresses before an element expands.

### 3. Staging
Use positioning, hierarchy, contrast, and movement to ensure the user's attention is directed toward the most important action.

### 4. Straight Ahead Action and Pose-to-Pose
Use continuous motion for organic effects and predefined animation states for predictable interface transitions.

### 5. Follow Through
When an element stops, secondary elements may continue moving briefly. Example: a dropdown's shadow or trailing decorative element settles after its container.

### 6. Overlapping Action
Related elements should not necessarily start and stop simultaneously. Use small timing differences to create natural movement.

### 7. Slow In and Slow Out
Animations should accelerate and decelerate naturally rather than starting and stopping abruptly.

### 8. Arcs
Movement should follow natural curved paths where appropriate instead of always moving in rigid straight lines.

### 9. Secondary Action
Add supporting motion that reinforces the primary interaction without competing with it.

### 10. Appeal
Motion should feel visually coherent, polished, and appropriate to the product's personality.

---

# CATEGORY 02 — MOTION PHYSICS AND TIMING

### 11. Easing Principle
Choose easing curves based on the type of movement. Avoid using linear motion for every interface interaction.

### 12. Ease In
Use gradual acceleration when an element begins moving from a resting position.

### 13. Ease Out
Use gradual deceleration when an element approaches its destination. Particularly useful for menus, modals, and tooltips.

### 14. Ease In-Out
Use acceleration and deceleration when an element moves between two established positions.

### 15. Duration Hierarchy
Small interactions should generally be faster than large spatial transitions. Avoid giving every animation identical duration.

### 16. Mass and Weight
Heavier visual objects should feel slower and more deliberate, while lightweight elements can move faster.

### 17. Momentum
Movement should communicate the direction and speed of the initiating action. Particularly relevant to scrolling and drag interactions.

### 18. Inertia
Elements should gradually settle after a drag or scroll action instead of stopping unnaturally.

### 19. Spring Physics
Use spring-based motion to create responsive interactions with controlled stiffness, damping, and mass.

### 20. Damping
Prevent elements from oscillating excessively. Motion should settle without distracting repeated bouncing.

---

# CATEGORY 03 — SPATIAL CONTINUITY AND TRANSFORMATIONS

### 21. Spatial Continuity
An element should maintain a recognizable relationship with its previous position when transitioning between interface states.

### 22. Shared Element Transition
When an element appears in multiple interface states, animate the same visual object between them rather than replacing it abruptly.

### 23. Scale Continuity
Use scaling to communicate that an element is expanding into or emerging from another element.

### 24. Position Continuity
Preserve the perceived location of an element during navigation or layout changes whenever possible.

### 25. Morphing
Transform one shape into another when the two states represent a meaningful relationship.

### 26. Transform Origin
Set the correct transformation origin to ensure elements expand, rotate, or collapse from a visually logical point.

### 27. Depth and Layering
Use shadows, scale, opacity, and controlled movement to communicate foreground, background, and overlapping layers.

### 28. Parallax
Move background and foreground elements at different speeds to communicate depth. Use sparingly in functional interfaces.

### 29. Camera Movement
Use controlled viewport movement to establish spatial context or guide attention when navigating complex interfaces.

### 30. Layout Continuity
When content is added, removed, or reordered, animate surrounding layout changes instead of allowing elements to jump unexpectedly.

---

# CATEGORY 04 — MICROINTERACTION PRINCIPLES

### 31. Trigger
Every microinteraction must have a clear trigger, such as click, hover, keyboard input, swipe, or system event.

### 32. Rules
Define what happens after the trigger, including conditions, states, timing, and expected outcomes.

### 33. Feedback
Every meaningful interaction should communicate that the system has received and processed the user's action.

### 34. Loops and Modes
Define the lifecycle of an interaction, including its initial state, active state, completion, cancellation, and reset.

### 35. Button Press Feedback
Buttons should visually respond to interaction through subtle compression, color, elevation, or other state changes.

### 36. Hover Feedback
Interactive elements should communicate their interactivity through appropriate hover-state changes on devices supporting hover.

### 37. Focus Feedback
Keyboard-focused elements must have clear and visible focus indicators.

### 38. Toggle State Transition
Toggles should animate clearly between enabled and disabled states, preserving the distinction between both states.

### 39. Checkbox Feedback
Checkboxes should communicate selection through immediate visual confirmation, such as a checkmark drawing or controlled fill transition.

### 40. Input Validation
Input validation should communicate success, errors, and required corrections without unnecessarily interrupting the user's workflow.

---

# CATEGORY 05 — FEEDBACK AND AFFORDANCE

### 41. Immediate Feedback
Respond to user actions as quickly as possible. Never leave the user wondering whether their interaction registered.

### 42. System Status Visibility
Communicate what the application is doing through progress indicators, loading states, status messages, or other appropriate feedback.

### 43. Optimistic Feedback
Where safe, show the expected result immediately while the system completes the underlying operation.

### 44. Error Recovery
Error states should explain what happened and guide users toward recovery rather than simply displaying an error animation.

### 45. Success Confirmation
Successful operations should have clear, proportionate confirmation through visual feedback.

### 46. Loading Continuity
Loading indicators should maintain context and avoid making the interface appear frozen.

### 47. Skeleton Loading
Use skeleton interfaces when the expected content structure is known. Transition into actual content without unnecessary layout shifts.

### 48. Progress Communication
Represent measurable progress accurately. Do not use misleading progress animations for operations with unknown completion times.

### 49. Affordance Through Motion
Use movement to reveal how an element can be interacted with, such as a draggable handle or expandable section.

### 50. Error Prevention
Use interaction feedback and motion to prevent accidental actions and communicate potentially destructive operations.

---

# CATEGORY 06 — TRANSITIONS AND NAVIGATION

### 51. Enter and Exit Transitions
Elements entering and leaving the interface should have consistent, intentional motion behavior.

### 52. Directional Consistency
Navigation motion should reinforce the user's understanding of where they came from and where they are going.

### 53. Modal Transition
Modals should appear with a clear relationship to the triggering action and disappear without losing the underlying context.

### 54. Drawer Transition
Drawers should enter from their logical edge and maintain spatial consistency with their trigger.

### 55. Dropdown Transition
Dropdown menus should open and close quickly without distracting overshoot or unnecessary movement.

### 56. Tab Transition
Tab switching should communicate the relationship between the selected tab and its corresponding content.

### 57. Page Transition
Page transitions should preserve orientation, avoid unnecessary delays, and communicate navigation hierarchy.

### 58. Accordion Transition
Expandable content should reveal and collapse smoothly while maintaining readable content flow.

### 59. Breadcrumb Continuity
Navigation hierarchy should remain understandable when moving between nested sections.

### 60. State Preservation
Transitions should not unnecessarily reset user selections, scroll positions, or entered data.

---

# CATEGORY 07 — GESTURE AND TOUCH INTERACTIONS

### 61. Direct Manipulation
Elements should respond in a way that makes users feel they are directly controlling the interface.

### 62. Drag Feedback
Dragged objects should visually follow the pointer or finger with minimal perceived latency.

### 63. Swipe Recognition
Swipe interactions should communicate their available directions and expected outcomes.

### 64. Gesture Threshold
Define reasonable movement thresholds to distinguish intentional gestures from accidental touches.

### 65. Release Behavior
When a user releases a dragged object, animate it toward the appropriate final position.

### 66. Snap Points
Use snapping to help objects settle into meaningful positions, such as cards, sliders, and panels.

### 67. Scroll Momentum
Scrolling should feel natural and consistent with the platform's established interaction behavior.

### 68. Pull-to-Refresh
Provide clear feedback throughout the pull, activation, loading, and completion phases.

### 69. Long Press
Communicate when a long-press action is recognized and reveal the appropriate contextual controls.

### 70. Gesture Cancellation
Users should be able to cancel or reverse gestures where appropriate without accidentally committing an action.

---

# CATEGORY 08 — COGNITIVE PSYCHOLOGY AND UX

### 71. Hick-Hyman Law
As the number of choices increases, decision time generally increases. Use motion and visual hierarchy to clarify choices, not introduce more.

### 72. Fitts's Law
The time required to reach a target depends on its size and distance. Ensure interactive elements remain accessible and easy to target.

### 73. Jakob's Law
Users expect familiar interaction patterns. Respect established platform conventions instead of introducing unnecessary novelty.

### 74. Miller's Law
Human working memory is limited. Avoid excessive simultaneous motion and unnecessary animated information.

### 75. Gestalt Principle of Continuity
Elements moving along a consistent path are perceived as related. Use this to communicate grouping and relationships.

### 76. Gestalt Principle of Proximity
Closely positioned elements are perceived as related. Animate related elements together when their relationship matters.

### 77. Change Blindness
Users can miss changes when too much happens simultaneously. Make important state changes sufficiently noticeable.

### 78. Attentional Guidance
Use motion to direct attention toward important changes, warnings, or available actions.

### 79. Cognitive Load Reduction
Motion should make interface changes easier to understand rather than requiring users to interpret decorative movement.

### 80. Predictability
Users should be able to anticipate the result of an interaction based on consistent motion patterns.

---

# CATEGORY 09 — ACCESSIBILITY AND PERFORMANCE

### 81. Reduced Motion
Respect operating-system and application-level reduced-motion preferences. Replace unnecessary movement with simple transitions or instant state changes.

### 82. Motion Sensitivity
Avoid aggressive zooming, large parallax movements, flashing, and continuous unnecessary animation.

### 83. Contrast Preservation
Maintain sufficient visual contrast throughout animated states, including hover, focus, disabled, and loading states.

### 84. Keyboard Accessibility
Every animated interaction must remain usable through keyboard controls where applicable.

### 85. Screen Reader Compatibility
Animation must not be the only way to communicate a state change. Provide appropriate semantic status announcements.

### 86. Frame Rate Consistency
Aim for smooth, consistent rendering. Target approximately 60 FPS where feasible.

### 87. GPU-Friendly Properties
Prefer transform and opacity animations where possible instead of repeatedly animating expensive layout properties.

### 88. Layout Shift Prevention
Avoid animations that unexpectedly move important content or cause cumulative layout instability.

### 89. Battery and CPU Awareness
Avoid continuous animations, excessive blur, unnecessary particle effects, and expensive rendering on resource-constrained devices.

### 90. Animation Cleanup
Stop animations, remove unnecessary listeners, and release resources when components unmount or become inactive.

---

# CATEGORY 10 — ADVANCED MOTION SYSTEMS

### 91. Motion Tokens
Define reusable motion tokens for duration, easing, spring configuration, delay, and spatial distance.

### 92. Motion Hierarchy
Establish primary, secondary, and tertiary motion levels according to importance and user attention.

### 93. Motion Consistency
Related components should use consistent animation patterns across the product.

### 94. Orchestration
Coordinate multiple animations through intentional sequencing and timing rather than triggering every element simultaneously.

### 95. Staggering
Introduce small delays between related elements to communicate grouping and hierarchy. Avoid excessive stagger delays.

### 96. Interruptibility
Animations should respond appropriately when users interact again before an existing animation finishes.

### 97. Reversibility
Where possible, allow interactions to reverse naturally, such as opening and closing a drawer or expanding and collapsing a panel.

### 98. Contextual Motion
Adapt motion according to the interaction, device, user preference, and importance of the state change.

### 99. Semantic Motion
Every animation should have a reason. Its movement, direction, speed, and visual behavior should communicate meaning.

### 100. Restraint
The best motion design is not the one with the most animations. Remove any movement that does not improve clarity, usability, feedback, or product personality.

---

# IMPLEMENTATION DIRECTIVES

When applying these principles:

1. First understand the product, its users, interaction patterns, and information architecture.
2. Identify every meaningful interactive component and its possible states.
3. Define the trigger, initial state, intermediate state, final state, and cancellation behavior.
4. Select the appropriate animation principle for each interaction.
5. Establish a consistent motion token system.
6. Define easing, duration, delay, distance, and transform origin.
7. Respect accessibility and reduced-motion preferences.
8. Optimize for performance and avoid unnecessary rendering work.
9. Ensure animations work with mouse, keyboard, touch, and trackpad where relevant.
10. Test animations under live content, slow network conditions, and smaller screens.

## MOTION DESIGN QUALITY CHECKLIST

Before shipping any animation, verify:

- Does the animation have a clear purpose?
- Does it communicate a meaningful state change?
- Does it provide appropriate interaction feedback?
- Is its duration appropriate?
- Does the easing feel natural?
- Is the direction consistent with the interface hierarchy?
- Does it preserve spatial continuity?
- Can users interrupt or reverse it where appropriate?
- Does it respect reduced-motion settings?
- Does it work on lower-end devices?
- Does it avoid unnecessary layout shifts?
- Does it remain accessible?
- Does it feel consistent with the rest of the product?

## FINAL PRINCIPLE

Never animate everything.

Use motion as a functional language that helps users understand what changed, why it changed, where something came from, and what they can do next.

Prioritize clarity, responsiveness, consistency, accessibility, and restraint over visual spectacle.
