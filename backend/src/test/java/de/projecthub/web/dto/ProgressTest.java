package de.projecthub.web.dto;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/** US-06: Berechnung des Fortschritts. */
class ProgressTest {

    @Test
    void noTasksMeansZeroPercent() {
        assertThat(Progress.of(0, 0)).isEqualTo(new Progress(0, 0, 0));
    }

    @Test
    void calculatesPercentOfDoneTasks() {
        assertThat(Progress.of(5, 2).percent()).isEqualTo(40);
        assertThat(Progress.of(2, 2).percent()).isEqualTo(100);
    }

    @Test
    void roundsToWholePercent() {
        assertThat(Progress.of(3, 1).percent()).isEqualTo(33);
        assertThat(Progress.of(3, 2).percent()).isEqualTo(67);
    }
}
