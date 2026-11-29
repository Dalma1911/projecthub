package de.projecthub.service;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Project;
import de.projecthub.domain.Role;
import de.projecthub.domain.Tenant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static de.projecthub.TestData.current;
import static de.projecthub.TestData.project;
import static de.projecthub.TestData.tenant;
import static de.projecthub.TestData.user;
import static org.assertj.core.api.Assertions.assertThat;

/** Unit-Tests der objektbezogenen Rechteprüfung (Ebene 3). */
class AccessPolicyTest {

    private AppUser lead;
    private AppUser member;
    private AppUser outsider;
    private AppUser admin;
    private AppUser foreignAdmin;
    private AppUser otherLead;
    private Project project;

    @BeforeEach
    void setUp() {
        Tenant a = tenant(1);
        Tenant b = tenant(2);
        lead = user(1, Role.PROJECT_LEAD, a);
        member = user(2, Role.EMPLOYEE, a);
        outsider = user(3, Role.EMPLOYEE, a);
        admin = user(4, Role.ADMIN, a);
        otherLead = user(5, Role.PROJECT_LEAD, a);
        foreignAdmin = user(6, Role.ADMIN, b);
        project = project(10, lead, a);
        project.getMembers().add(member);
    }

    @Test
    void leadCanViewAndManage() {
        assertThat(AccessPolicy.canView(project, current(lead))).isTrue();
        assertThat(AccessPolicy.canManage(project, current(lead))).isTrue();
    }

    @Test
    void memberCanViewButNotManage() {
        assertThat(AccessPolicy.canView(project, current(member))).isTrue();
        assertThat(AccessPolicy.canManage(project, current(member))).isFalse();
    }

    @Test
    void outsiderCanNeitherViewNorManage() {
        assertThat(AccessPolicy.canView(project, current(outsider))).isFalse();
        assertThat(AccessPolicy.canManage(project, current(outsider))).isFalse();
    }

    @Test
    void otherProjectLeadCannotManageForeignProject() {
        assertThat(AccessPolicy.canView(project, current(otherLead))).isFalse();
        assertThat(AccessPolicy.canManage(project, current(otherLead))).isFalse();
    }

    @Test
    void adminOfSameTenantCanViewAndManage() {
        assertThat(AccessPolicy.canView(project, current(admin))).isTrue();
        assertThat(AccessPolicy.canManage(project, current(admin))).isTrue();
    }

    @Test
    void adminOfOtherTenantHasNoAccess() {
        assertThat(AccessPolicy.canView(project, current(foreignAdmin))).isFalse();
        assertThat(AccessPolicy.canManage(project, current(foreignAdmin))).isFalse();
    }
}
