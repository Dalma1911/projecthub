package de.projecthub.service;

import de.projecthub.domain.AppUser;
import de.projecthub.domain.Project;
import de.projecthub.domain.ProjectStatus;
import de.projecthub.domain.Role;
import de.projecthub.domain.Tenant;
import de.projecthub.repository.AppUserRepository;
import de.projecthub.repository.ProjectRepository;
import de.projecthub.repository.TaskRepository;
import de.projecthub.repository.TenantRepository;
import de.projecthub.web.dto.ProjectDetail;
import de.projecthub.web.dto.ProjectRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static de.projecthub.TestData.current;
import static de.projecthub.TestData.project;
import static de.projecthub.TestData.tenant;
import static de.projecthub.TestData.user;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Unit-Tests der Fachregeln im ProjectService. Die Repositories sind durch Mockito ersetzt. */
@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

    @Mock
    private ProjectRepository projects;
    @Mock
    private TaskRepository tasks;
    @Mock
    private AppUserRepository users;
    @Mock
    private TenantRepository tenants;

    @InjectMocks
    private ProjectService service;

    private Tenant tenant;
    private AppUser lead;
    private AppUser member;
    private Project project;

    @BeforeEach
    void setUp() {
        tenant = tenant(1);
        lead = user(1, Role.PROJECT_LEAD, tenant);
        member = user(2, Role.EMPLOYEE, tenant);
        project = project(10, lead, tenant);
        project.getMembers().add(member);
        lenient().when(projects.findByIdAndTenantId(10L, 1L)).thenReturn(Optional.of(project));
        lenient().when(tasks.countByProjectAndStatus(anyCollection())).thenReturn(List.of());
    }

    @Test
    void createRejectsEndBeforeStart() {
        ProjectRequest request = new ProjectRequest("Neu", null,
                LocalDate.of(2026, 12, 1), LocalDate.of(2026, 11, 1), null);

        assertThatThrownBy(() -> service.create(request, current(lead)))
                .isInstanceOf(BusinessRuleException.class)
                .extracting("field").isEqualTo("dueDate");
        verify(projects, never()).save(any());
    }

    @Test
    void projectLeadCannotAssignAnotherLead() {
        ProjectRequest request = new ProjectRequest("Neu", null, null, null, 99L);

        assertThatThrownBy(() -> service.create(request, current(lead)))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void archivedProjectIsReadOnly() {
        project.setStatus(ProjectStatus.ARCHIVED);
        ProjectRequest request = new ProjectRequest("Umbenannt", null, null, null, null);

        assertThatThrownBy(() -> service.update(10L, request, current(lead)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("archiviert");
        assertThat(project.getName()).isEqualTo("Projekt 10");
    }

    @Test
    void memberCannotUpdateProject() {
        ProjectRequest request = new ProjectRequest("Umbenannt", null, null, null, null);

        assertThatThrownBy(() -> service.update(10L, request, current(member)))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void leadStaysMemberWhenMembersAreReplaced() {
        AppUser newMember = user(3, Role.EMPLOYEE, tenant);
        when(users.findByIdInAndTenantId(anyCollection(), eq(1L))).thenReturn(List.of(newMember));
        when(tasks.findByProjectIdOrderByCreatedAtAscIdAsc(anyLong())).thenReturn(List.of());

        ProjectDetail result = service.setMembers(10L, List.of(3L), current(lead));

        assertThat(project.getMembers()).containsExactlyInAnyOrder(lead, newMember);
        assertThat(result.members()).hasSize(2);
    }

    @Test
    void inactiveUsersCannotBecomeMembers() {
        AppUser inactive = user(3, Role.EMPLOYEE, tenant);
        inactive.setActive(false);
        when(users.findByIdInAndTenantId(anyCollection(), eq(1L))).thenReturn(List.of(inactive));

        assertThatThrownBy(() -> service.setMembers(10L, List.of(3L), current(lead)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("aktive");
    }

    @Test
    void unknownProjectOrOtherTenantGives404() {
        when(projects.findByIdAndTenantId(77L, 1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.get(77L, current(lead)))
                .isInstanceOf(NotFoundException.class);
    }
}
