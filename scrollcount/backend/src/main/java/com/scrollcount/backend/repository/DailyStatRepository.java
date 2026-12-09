package com.scrollcount.backend.repository;

import com.scrollcount.backend.entity.DailyStat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyStatRepository extends JpaRepository<DailyStat, Long> {

    Optional<DailyStat> findByUserIdAndAppNameAndStatDate(Long userId, String appName, LocalDate statDate);

    List<DailyStat> findByUserIdAndStatDateBetweenOrderByStatDateAsc(
            Long userId, LocalDate from, LocalDate to);

    @Query("SELECT d FROM DailyStat d WHERE d.user.id = :userId AND d.statDate = :date")
    List<DailyStat> findByUserIdAndDate(@Param("userId") Long userId, @Param("date") LocalDate date);

    @Query("SELECT d.statDate FROM DailyStat d WHERE d.user.id = :userId " +
           "GROUP BY d.statDate HAVING SUM(d.reelsCount) > 0 ORDER BY d.statDate ASC")
    List<LocalDate> findActiveDatesByUserId(@Param("userId") Long userId);

    @Query("SELECT d.user.id, COALESCE(SUM(d.reelsCount), 0), COALESCE(SUM(d.secondsSpent), 0) " +
           "FROM DailyStat d WHERE d.user.id IN :userIds AND d.statDate BETWEEN :from AND :to " +
           "GROUP BY d.user.id")
    List<Object[]> sumStatsByUserIdsAndDateBetween(
            @Param("userIds") List<Long> userIds,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to);

    void deleteAllByUserId(Long userId);
}
