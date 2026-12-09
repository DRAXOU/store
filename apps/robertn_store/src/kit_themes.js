'use strict';
/**
 * Colour scheme for 7hymaDrive: dark BMW-inspired surfaces with a red highlight.
 */
const THEMES = {
    m_tricolour: {
        bg: '#050608', panelTop: '#15171c', panelBottom: '#090a0d', panelEdge: '#343943',
        track: '#20242b', text: '#f7f7f8', dim: '#9aa1ad', accent: '#e31b3b',
    },
};

function theme(id) { return THEMES[id] || THEMES.m_tricolour; }

module.exports = { THEMES, theme };
