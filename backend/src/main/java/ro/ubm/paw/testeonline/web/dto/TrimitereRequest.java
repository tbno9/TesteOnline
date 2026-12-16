package ro.ubm.paw.testeonline.web.dto;

import jakarta.validation.constraints.NotNull;

import java.util.Set;

/** Variantele bifate de student. Lista goala = nimic bifat (scor 0), dar e voie. */
public record TrimitereRequest(@NotNull Set<Long> variantaIds) { }
