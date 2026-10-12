package com.swatmilk.report.data.local.dao

import androidx.room.*
import com.swatmilk.report.data.local.entity.MemberEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface MemberDao {
    @Query("SELECT * FROM members WHERE centerId = :centerId AND status = 'active' ORDER BY memberCode ASC")
    fun getAllMembers(centerId: Long): Flow<List<MemberEntity>>

    @Query("SELECT * FROM members WHERE centerId = :centerId AND (memberCode LIKE '%' || :query || '%' OR fullName LIKE '%' || :query || '%' OR mobile LIKE '%' || :query || '%')")
    suspend fun searchMembers(centerId: Long, query: String): List<MemberEntity>

    @Query("SELECT * FROM members WHERE id = :id LIMIT 1")
    suspend fun getMemberById(id: Long): MemberEntity?

    @Query("SELECT * FROM members WHERE memberCode = :code AND centerId = :centerId LIMIT 1")
    suspend fun getMemberByCode(centerId: Long, code: String): MemberEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMembers(members: List<MemberEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertMember(member: MemberEntity)

    @Query("DELETE FROM members WHERE centerId = :centerId")
    suspend fun clearMembers(centerId: Long)
}
