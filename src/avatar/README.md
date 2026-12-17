model.js, options.js, portrait.js, poses.js, render.js, look.js and edgeShade.js come unchanged from SameDesk
(github.com/berkaycinar-dev/SameDesk, frontend/src/avatars; edgeShade.js from frontend/src/rooms/core), where Servet Demir wrote the voxel avatar.
Only the i18n import points at the local stub (i18n.js) and look.js imports ./edgeShade. Update them by copying again from that repo.
