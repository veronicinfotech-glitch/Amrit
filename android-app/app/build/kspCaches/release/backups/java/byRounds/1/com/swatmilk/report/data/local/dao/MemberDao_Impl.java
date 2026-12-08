package com.swatmilk.report.data.local.dao;

import android.database.Cursor;
import android.os.CancellationSignal;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.room.CoroutinesRoom;
import androidx.room.EntityInsertionAdapter;
import androidx.room.RoomDatabase;
import androidx.room.RoomSQLiteQuery;
import androidx.room.SharedSQLiteStatement;
import androidx.room.util.CursorUtil;
import androidx.room.util.DBUtil;
import androidx.sqlite.db.SupportSQLiteStatement;
import com.swatmilk.report.data.local.entity.MemberEntity;
import java.lang.Class;
import java.lang.Exception;
import java.lang.Object;
import java.lang.Override;
import java.lang.String;
import java.lang.SuppressWarnings;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.Callable;
import javax.annotation.processing.Generated;
import kotlin.Unit;
import kotlin.coroutines.Continuation;
import kotlinx.coroutines.flow.Flow;

@Generated("androidx.room.RoomProcessor")
@SuppressWarnings({"unchecked", "deprecation"})
public final class MemberDao_Impl implements MemberDao {
  private final RoomDatabase __db;

  private final EntityInsertionAdapter<MemberEntity> __insertionAdapterOfMemberEntity;

  private final SharedSQLiteStatement __preparedStmtOfClearMembers;

  public MemberDao_Impl(@NonNull final RoomDatabase __db) {
    this.__db = __db;
    this.__insertionAdapterOfMemberEntity = new EntityInsertionAdapter<MemberEntity>(__db) {
      @Override
      @NonNull
      protected String createQuery() {
        return "INSERT OR REPLACE INTO `members` (`id`,`centerId`,`memberCode`,`fullName`,`fatherName`,`mobile`,`altMobile`,`village`,`bankName`,`bankAccountNo`,`ifscCode`,`status`,`defaultMilkType`,`pendingBalance`,`lastSyncedAt`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
      }

      @Override
      protected void bind(@NonNull final SupportSQLiteStatement statement,
          @NonNull final MemberEntity entity) {
        statement.bindLong(1, entity.getId());
        statement.bindLong(2, entity.getCenterId());
        statement.bindString(3, entity.getMemberCode());
        statement.bindString(4, entity.getFullName());
        if (entity.getFatherName() == null) {
          statement.bindNull(5);
        } else {
          statement.bindString(5, entity.getFatherName());
        }
        statement.bindString(6, entity.getMobile());
        if (entity.getAltMobile() == null) {
          statement.bindNull(7);
        } else {
          statement.bindString(7, entity.getAltMobile());
        }
        if (entity.getVillage() == null) {
          statement.bindNull(8);
        } else {
          statement.bindString(8, entity.getVillage());
        }
        if (entity.getBankName() == null) {
          statement.bindNull(9);
        } else {
          statement.bindString(9, entity.getBankName());
        }
        if (entity.getBankAccountNo() == null) {
          statement.bindNull(10);
        } else {
          statement.bindString(10, entity.getBankAccountNo());
        }
        if (entity.getIfscCode() == null) {
          statement.bindNull(11);
        } else {
          statement.bindString(11, entity.getIfscCode());
        }
        statement.bindString(12, entity.getStatus());
        statement.bindString(13, entity.getDefaultMilkType());
        statement.bindDouble(14, entity.getPendingBalance());
        statement.bindLong(15, entity.getLastSyncedAt());
      }
    };
    this.__preparedStmtOfClearMembers = new SharedSQLiteStatement(__db) {
      @Override
      @NonNull
      public String createQuery() {
        final String _query = "DELETE FROM members WHERE centerId = ?";
        return _query;
      }
    };
  }

  @Override
  public Object insertMembers(final List<MemberEntity> members,
      final Continuation<? super Unit> $completion) {
    return CoroutinesRoom.execute(__db, true, new Callable<Unit>() {
      @Override
      @NonNull
      public Unit call() throws Exception {
        __db.beginTransaction();
        try {
          __insertionAdapterOfMemberEntity.insert(members);
          __db.setTransactionSuccessful();
          return Unit.INSTANCE;
        } finally {
          __db.endTransaction();
        }
      }
    }, $completion);
  }

  @Override
  public Object insertMember(final MemberEntity member,
      final Continuation<? super Unit> $completion) {
    return CoroutinesRoom.execute(__db, true, new Callable<Unit>() {
      @Override
      @NonNull
      public Unit call() throws Exception {
        __db.beginTransaction();
        try {
          __insertionAdapterOfMemberEntity.insert(member);
          __db.setTransactionSuccessful();
          return Unit.INSTANCE;
        } finally {
          __db.endTransaction();
        }
      }
    }, $completion);
  }

  @Override
  public Object clearMembers(final long centerId, final Continuation<? super Unit> $completion) {
    return CoroutinesRoom.execute(__db, true, new Callable<Unit>() {
      @Override
      @NonNull
      public Unit call() throws Exception {
        final SupportSQLiteStatement _stmt = __preparedStmtOfClearMembers.acquire();
        int _argIndex = 1;
        _stmt.bindLong(_argIndex, centerId);
        try {
          __db.beginTransaction();
          try {
            _stmt.executeUpdateDelete();
            __db.setTransactionSuccessful();
            return Unit.INSTANCE;
          } finally {
            __db.endTransaction();
          }
        } finally {
          __preparedStmtOfClearMembers.release(_stmt);
        }
      }
    }, $completion);
  }

  @Override
  public Flow<List<MemberEntity>> getAllMembers(final long centerId) {
    final String _sql = "SELECT * FROM members WHERE centerId = ? AND status = 'active' ORDER BY memberCode ASC";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 1);
    int _argIndex = 1;
    _statement.bindLong(_argIndex, centerId);
    return CoroutinesRoom.createFlow(__db, false, new String[] {"members"}, new Callable<List<MemberEntity>>() {
      @Override
      @NonNull
      public List<MemberEntity> call() throws Exception {
        final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
        try {
          final int _cursorIndexOfId = CursorUtil.getColumnIndexOrThrow(_cursor, "id");
          final int _cursorIndexOfCenterId = CursorUtil.getColumnIndexOrThrow(_cursor, "centerId");
          final int _cursorIndexOfMemberCode = CursorUtil.getColumnIndexOrThrow(_cursor, "memberCode");
          final int _cursorIndexOfFullName = CursorUtil.getColumnIndexOrThrow(_cursor, "fullName");
          final int _cursorIndexOfFatherName = CursorUtil.getColumnIndexOrThrow(_cursor, "fatherName");
          final int _cursorIndexOfMobile = CursorUtil.getColumnIndexOrThrow(_cursor, "mobile");
          final int _cursorIndexOfAltMobile = CursorUtil.getColumnIndexOrThrow(_cursor, "altMobile");
          final int _cursorIndexOfVillage = CursorUtil.getColumnIndexOrThrow(_cursor, "village");
          final int _cursorIndexOfBankName = CursorUtil.getColumnIndexOrThrow(_cursor, "bankName");
          final int _cursorIndexOfBankAccountNo = CursorUtil.getColumnIndexOrThrow(_cursor, "bankAccountNo");
          final int _cursorIndexOfIfscCode = CursorUtil.getColumnIndexOrThrow(_cursor, "ifscCode");
          final int _cursorIndexOfStatus = CursorUtil.getColumnIndexOrThrow(_cursor, "status");
          final int _cursorIndexOfDefaultMilkType = CursorUtil.getColumnIndexOrThrow(_cursor, "defaultMilkType");
          final int _cursorIndexOfPendingBalance = CursorUtil.getColumnIndexOrThrow(_cursor, "pendingBalance");
          final int _cursorIndexOfLastSyncedAt = CursorUtil.getColumnIndexOrThrow(_cursor, "lastSyncedAt");
          final List<MemberEntity> _result = new ArrayList<MemberEntity>(_cursor.getCount());
          while (_cursor.moveToNext()) {
            final MemberEntity _item;
            final long _tmpId;
            _tmpId = _cursor.getLong(_cursorIndexOfId);
            final long _tmpCenterId;
            _tmpCenterId = _cursor.getLong(_cursorIndexOfCenterId);
            final String _tmpMemberCode;
            _tmpMemberCode = _cursor.getString(_cursorIndexOfMemberCode);
            final String _tmpFullName;
            _tmpFullName = _cursor.getString(_cursorIndexOfFullName);
            final String _tmpFatherName;
            if (_cursor.isNull(_cursorIndexOfFatherName)) {
              _tmpFatherName = null;
            } else {
              _tmpFatherName = _cursor.getString(_cursorIndexOfFatherName);
            }
            final String _tmpMobile;
            _tmpMobile = _cursor.getString(_cursorIndexOfMobile);
            final String _tmpAltMobile;
            if (_cursor.isNull(_cursorIndexOfAltMobile)) {
              _tmpAltMobile = null;
            } else {
              _tmpAltMobile = _cursor.getString(_cursorIndexOfAltMobile);
            }
            final String _tmpVillage;
            if (_cursor.isNull(_cursorIndexOfVillage)) {
              _tmpVillage = null;
            } else {
              _tmpVillage = _cursor.getString(_cursorIndexOfVillage);
            }
            final String _tmpBankName;
            if (_cursor.isNull(_cursorIndexOfBankName)) {
              _tmpBankName = null;
            } else {
              _tmpBankName = _cursor.getString(_cursorIndexOfBankName);
            }
            final String _tmpBankAccountNo;
            if (_cursor.isNull(_cursorIndexOfBankAccountNo)) {
              _tmpBankAccountNo = null;
            } else {
              _tmpBankAccountNo = _cursor.getString(_cursorIndexOfBankAccountNo);
            }
            final String _tmpIfscCode;
            if (_cursor.isNull(_cursorIndexOfIfscCode)) {
              _tmpIfscCode = null;
            } else {
              _tmpIfscCode = _cursor.getString(_cursorIndexOfIfscCode);
            }
            final String _tmpStatus;
            _tmpStatus = _cursor.getString(_cursorIndexOfStatus);
            final String _tmpDefaultMilkType;
            _tmpDefaultMilkType = _cursor.getString(_cursorIndexOfDefaultMilkType);
            final double _tmpPendingBalance;
            _tmpPendingBalance = _cursor.getDouble(_cursorIndexOfPendingBalance);
            final long _tmpLastSyncedAt;
            _tmpLastSyncedAt = _cursor.getLong(_cursorIndexOfLastSyncedAt);
            _item = new MemberEntity(_tmpId,_tmpCenterId,_tmpMemberCode,_tmpFullName,_tmpFatherName,_tmpMobile,_tmpAltMobile,_tmpVillage,_tmpBankName,_tmpBankAccountNo,_tmpIfscCode,_tmpStatus,_tmpDefaultMilkType,_tmpPendingBalance,_tmpLastSyncedAt);
            _result.add(_item);
          }
          return _result;
        } finally {
          _cursor.close();
        }
      }

      @Override
      protected void finalize() {
        _statement.release();
      }
    });
  }

  @Override
  public Object searchMembers(final long centerId, final String query,
      final Continuation<? super List<MemberEntity>> $completion) {
    final String _sql = "SELECT * FROM members WHERE centerId = ? AND (memberCode LIKE '%' || ? || '%' OR fullName LIKE '%' || ? || '%' OR mobile LIKE '%' || ? || '%')";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 4);
    int _argIndex = 1;
    _statement.bindLong(_argIndex, centerId);
    _argIndex = 2;
    _statement.bindString(_argIndex, query);
    _argIndex = 3;
    _statement.bindString(_argIndex, query);
    _argIndex = 4;
    _statement.bindString(_argIndex, query);
    final CancellationSignal _cancellationSignal = DBUtil.createCancellationSignal();
    return CoroutinesRoom.execute(__db, false, _cancellationSignal, new Callable<List<MemberEntity>>() {
      @Override
      @NonNull
      public List<MemberEntity> call() throws Exception {
        final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
        try {
          final int _cursorIndexOfId = CursorUtil.getColumnIndexOrThrow(_cursor, "id");
          final int _cursorIndexOfCenterId = CursorUtil.getColumnIndexOrThrow(_cursor, "centerId");
          final int _cursorIndexOfMemberCode = CursorUtil.getColumnIndexOrThrow(_cursor, "memberCode");
          final int _cursorIndexOfFullName = CursorUtil.getColumnIndexOrThrow(_cursor, "fullName");
          final int _cursorIndexOfFatherName = CursorUtil.getColumnIndexOrThrow(_cursor, "fatherName");
          final int _cursorIndexOfMobile = CursorUtil.getColumnIndexOrThrow(_cursor, "mobile");
          final int _cursorIndexOfAltMobile = CursorUtil.getColumnIndexOrThrow(_cursor, "altMobile");
          final int _cursorIndexOfVillage = CursorUtil.getColumnIndexOrThrow(_cursor, "village");
          final int _cursorIndexOfBankName = CursorUtil.getColumnIndexOrThrow(_cursor, "bankName");
          final int _cursorIndexOfBankAccountNo = CursorUtil.getColumnIndexOrThrow(_cursor, "bankAccountNo");
          final int _cursorIndexOfIfscCode = CursorUtil.getColumnIndexOrThrow(_cursor, "ifscCode");
          final int _cursorIndexOfStatus = CursorUtil.getColumnIndexOrThrow(_cursor, "status");
          final int _cursorIndexOfDefaultMilkType = CursorUtil.getColumnIndexOrThrow(_cursor, "defaultMilkType");
          final int _cursorIndexOfPendingBalance = CursorUtil.getColumnIndexOrThrow(_cursor, "pendingBalance");
          final int _cursorIndexOfLastSyncedAt = CursorUtil.getColumnIndexOrThrow(_cursor, "lastSyncedAt");
          final List<MemberEntity> _result = new ArrayList<MemberEntity>(_cursor.getCount());
          while (_cursor.moveToNext()) {
            final MemberEntity _item;
            final long _tmpId;
            _tmpId = _cursor.getLong(_cursorIndexOfId);
            final long _tmpCenterId;
            _tmpCenterId = _cursor.getLong(_cursorIndexOfCenterId);
            final String _tmpMemberCode;
            _tmpMemberCode = _cursor.getString(_cursorIndexOfMemberCode);
            final String _tmpFullName;
            _tmpFullName = _cursor.getString(_cursorIndexOfFullName);
            final String _tmpFatherName;
            if (_cursor.isNull(_cursorIndexOfFatherName)) {
              _tmpFatherName = null;
            } else {
              _tmpFatherName = _cursor.getString(_cursorIndexOfFatherName);
            }
            final String _tmpMobile;
            _tmpMobile = _cursor.getString(_cursorIndexOfMobile);
            final String _tmpAltMobile;
            if (_cursor.isNull(_cursorIndexOfAltMobile)) {
              _tmpAltMobile = null;
            } else {
              _tmpAltMobile = _cursor.getString(_cursorIndexOfAltMobile);
            }
            final String _tmpVillage;
            if (_cursor.isNull(_cursorIndexOfVillage)) {
              _tmpVillage = null;
            } else {
              _tmpVillage = _cursor.getString(_cursorIndexOfVillage);
            }
            final String _tmpBankName;
            if (_cursor.isNull(_cursorIndexOfBankName)) {
              _tmpBankName = null;
            } else {
              _tmpBankName = _cursor.getString(_cursorIndexOfBankName);
            }
            final String _tmpBankAccountNo;
            if (_cursor.isNull(_cursorIndexOfBankAccountNo)) {
              _tmpBankAccountNo = null;
            } else {
              _tmpBankAccountNo = _cursor.getString(_cursorIndexOfBankAccountNo);
            }
            final String _tmpIfscCode;
            if (_cursor.isNull(_cursorIndexOfIfscCode)) {
              _tmpIfscCode = null;
            } else {
              _tmpIfscCode = _cursor.getString(_cursorIndexOfIfscCode);
            }
            final String _tmpStatus;
            _tmpStatus = _cursor.getString(_cursorIndexOfStatus);
            final String _tmpDefaultMilkType;
            _tmpDefaultMilkType = _cursor.getString(_cursorIndexOfDefaultMilkType);
            final double _tmpPendingBalance;
            _tmpPendingBalance = _cursor.getDouble(_cursorIndexOfPendingBalance);
            final long _tmpLastSyncedAt;
            _tmpLastSyncedAt = _cursor.getLong(_cursorIndexOfLastSyncedAt);
            _item = new MemberEntity(_tmpId,_tmpCenterId,_tmpMemberCode,_tmpFullName,_tmpFatherName,_tmpMobile,_tmpAltMobile,_tmpVillage,_tmpBankName,_tmpBankAccountNo,_tmpIfscCode,_tmpStatus,_tmpDefaultMilkType,_tmpPendingBalance,_tmpLastSyncedAt);
            _result.add(_item);
          }
          return _result;
        } finally {
          _cursor.close();
          _statement.release();
        }
      }
    }, $completion);
  }

  @Override
  public Object getMemberById(final long id, final Continuation<? super MemberEntity> $completion) {
    final String _sql = "SELECT * FROM members WHERE id = ? LIMIT 1";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 1);
    int _argIndex = 1;
    _statement.bindLong(_argIndex, id);
    final CancellationSignal _cancellationSignal = DBUtil.createCancellationSignal();
    return CoroutinesRoom.execute(__db, false, _cancellationSignal, new Callable<MemberEntity>() {
      @Override
      @Nullable
      public MemberEntity call() throws Exception {
        final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
        try {
          final int _cursorIndexOfId = CursorUtil.getColumnIndexOrThrow(_cursor, "id");
          final int _cursorIndexOfCenterId = CursorUtil.getColumnIndexOrThrow(_cursor, "centerId");
          final int _cursorIndexOfMemberCode = CursorUtil.getColumnIndexOrThrow(_cursor, "memberCode");
          final int _cursorIndexOfFullName = CursorUtil.getColumnIndexOrThrow(_cursor, "fullName");
          final int _cursorIndexOfFatherName = CursorUtil.getColumnIndexOrThrow(_cursor, "fatherName");
          final int _cursorIndexOfMobile = CursorUtil.getColumnIndexOrThrow(_cursor, "mobile");
          final int _cursorIndexOfAltMobile = CursorUtil.getColumnIndexOrThrow(_cursor, "altMobile");
          final int _cursorIndexOfVillage = CursorUtil.getColumnIndexOrThrow(_cursor, "village");
          final int _cursorIndexOfBankName = CursorUtil.getColumnIndexOrThrow(_cursor, "bankName");
          final int _cursorIndexOfBankAccountNo = CursorUtil.getColumnIndexOrThrow(_cursor, "bankAccountNo");
          final int _cursorIndexOfIfscCode = CursorUtil.getColumnIndexOrThrow(_cursor, "ifscCode");
          final int _cursorIndexOfStatus = CursorUtil.getColumnIndexOrThrow(_cursor, "status");
          final int _cursorIndexOfDefaultMilkType = CursorUtil.getColumnIndexOrThrow(_cursor, "defaultMilkType");
          final int _cursorIndexOfPendingBalance = CursorUtil.getColumnIndexOrThrow(_cursor, "pendingBalance");
          final int _cursorIndexOfLastSyncedAt = CursorUtil.getColumnIndexOrThrow(_cursor, "lastSyncedAt");
          final MemberEntity _result;
          if (_cursor.moveToFirst()) {
            final long _tmpId;
            _tmpId = _cursor.getLong(_cursorIndexOfId);
            final long _tmpCenterId;
            _tmpCenterId = _cursor.getLong(_cursorIndexOfCenterId);
            final String _tmpMemberCode;
            _tmpMemberCode = _cursor.getString(_cursorIndexOfMemberCode);
            final String _tmpFullName;
            _tmpFullName = _cursor.getString(_cursorIndexOfFullName);
            final String _tmpFatherName;
            if (_cursor.isNull(_cursorIndexOfFatherName)) {
              _tmpFatherName = null;
            } else {
              _tmpFatherName = _cursor.getString(_cursorIndexOfFatherName);
            }
            final String _tmpMobile;
            _tmpMobile = _cursor.getString(_cursorIndexOfMobile);
            final String _tmpAltMobile;
            if (_cursor.isNull(_cursorIndexOfAltMobile)) {
              _tmpAltMobile = null;
            } else {
              _tmpAltMobile = _cursor.getString(_cursorIndexOfAltMobile);
            }
            final String _tmpVillage;
            if (_cursor.isNull(_cursorIndexOfVillage)) {
              _tmpVillage = null;
            } else {
              _tmpVillage = _cursor.getString(_cursorIndexOfVillage);
            }
            final String _tmpBankName;
            if (_cursor.isNull(_cursorIndexOfBankName)) {
              _tmpBankName = null;
            } else {
              _tmpBankName = _cursor.getString(_cursorIndexOfBankName);
            }
            final String _tmpBankAccountNo;
            if (_cursor.isNull(_cursorIndexOfBankAccountNo)) {
              _tmpBankAccountNo = null;
            } else {
              _tmpBankAccountNo = _cursor.getString(_cursorIndexOfBankAccountNo);
            }
            final String _tmpIfscCode;
            if (_cursor.isNull(_cursorIndexOfIfscCode)) {
              _tmpIfscCode = null;
            } else {
              _tmpIfscCode = _cursor.getString(_cursorIndexOfIfscCode);
            }
            final String _tmpStatus;
            _tmpStatus = _cursor.getString(_cursorIndexOfStatus);
            final String _tmpDefaultMilkType;
            _tmpDefaultMilkType = _cursor.getString(_cursorIndexOfDefaultMilkType);
            final double _tmpPendingBalance;
            _tmpPendingBalance = _cursor.getDouble(_cursorIndexOfPendingBalance);
            final long _tmpLastSyncedAt;
            _tmpLastSyncedAt = _cursor.getLong(_cursorIndexOfLastSyncedAt);
            _result = new MemberEntity(_tmpId,_tmpCenterId,_tmpMemberCode,_tmpFullName,_tmpFatherName,_tmpMobile,_tmpAltMobile,_tmpVillage,_tmpBankName,_tmpBankAccountNo,_tmpIfscCode,_tmpStatus,_tmpDefaultMilkType,_tmpPendingBalance,_tmpLastSyncedAt);
          } else {
            _result = null;
          }
          return _result;
        } finally {
          _cursor.close();
          _statement.release();
        }
      }
    }, $completion);
  }

  @Override
  public Object getMemberByCode(final long centerId, final String code,
      final Continuation<? super MemberEntity> $completion) {
    final String _sql = "SELECT * FROM members WHERE memberCode = ? AND centerId = ? LIMIT 1";
    final RoomSQLiteQuery _statement = RoomSQLiteQuery.acquire(_sql, 2);
    int _argIndex = 1;
    _statement.bindString(_argIndex, code);
    _argIndex = 2;
    _statement.bindLong(_argIndex, centerId);
    final CancellationSignal _cancellationSignal = DBUtil.createCancellationSignal();
    return CoroutinesRoom.execute(__db, false, _cancellationSignal, new Callable<MemberEntity>() {
      @Override
      @Nullable
      public MemberEntity call() throws Exception {
        final Cursor _cursor = DBUtil.query(__db, _statement, false, null);
        try {
          final int _cursorIndexOfId = CursorUtil.getColumnIndexOrThrow(_cursor, "id");
          final int _cursorIndexOfCenterId = CursorUtil.getColumnIndexOrThrow(_cursor, "centerId");
          final int _cursorIndexOfMemberCode = CursorUtil.getColumnIndexOrThrow(_cursor, "memberCode");
          final int _cursorIndexOfFullName = CursorUtil.getColumnIndexOrThrow(_cursor, "fullName");
          final int _cursorIndexOfFatherName = CursorUtil.getColumnIndexOrThrow(_cursor, "fatherName");
          final int _cursorIndexOfMobile = CursorUtil.getColumnIndexOrThrow(_cursor, "mobile");
          final int _cursorIndexOfAltMobile = CursorUtil.getColumnIndexOrThrow(_cursor, "altMobile");
          final int _cursorIndexOfVillage = CursorUtil.getColumnIndexOrThrow(_cursor, "village");
          final int _cursorIndexOfBankName = CursorUtil.getColumnIndexOrThrow(_cursor, "bankName");
          final int _cursorIndexOfBankAccountNo = CursorUtil.getColumnIndexOrThrow(_cursor, "bankAccountNo");
          final int _cursorIndexOfIfscCode = CursorUtil.getColumnIndexOrThrow(_cursor, "ifscCode");
          final int _cursorIndexOfStatus = CursorUtil.getColumnIndexOrThrow(_cursor, "status");
          final int _cursorIndexOfDefaultMilkType = CursorUtil.getColumnIndexOrThrow(_cursor, "defaultMilkType");
          final int _cursorIndexOfPendingBalance = CursorUtil.getColumnIndexOrThrow(_cursor, "pendingBalance");
          final int _cursorIndexOfLastSyncedAt = CursorUtil.getColumnIndexOrThrow(_cursor, "lastSyncedAt");
          final MemberEntity _result;
          if (_cursor.moveToFirst()) {
            final long _tmpId;
            _tmpId = _cursor.getLong(_cursorIndexOfId);
            final long _tmpCenterId;
            _tmpCenterId = _cursor.getLong(_cursorIndexOfCenterId);
            final String _tmpMemberCode;
            _tmpMemberCode = _cursor.getString(_cursorIndexOfMemberCode);
            final String _tmpFullName;
            _tmpFullName = _cursor.getString(_cursorIndexOfFullName);
            final String _tmpFatherName;
            if (_cursor.isNull(_cursorIndexOfFatherName)) {
              _tmpFatherName = null;
            } else {
              _tmpFatherName = _cursor.getString(_cursorIndexOfFatherName);
            }
            final String _tmpMobile;
            _tmpMobile = _cursor.getString(_cursorIndexOfMobile);
            final String _tmpAltMobile;
            if (_cursor.isNull(_cursorIndexOfAltMobile)) {
              _tmpAltMobile = null;
            } else {
              _tmpAltMobile = _cursor.getString(_cursorIndexOfAltMobile);
            }
            final String _tmpVillage;
            if (_cursor.isNull(_cursorIndexOfVillage)) {
              _tmpVillage = null;
            } else {
              _tmpVillage = _cursor.getString(_cursorIndexOfVillage);
            }
            final String _tmpBankName;
            if (_cursor.isNull(_cursorIndexOfBankName)) {
              _tmpBankName = null;
            } else {
              _tmpBankName = _cursor.getString(_cursorIndexOfBankName);
            }
            final String _tmpBankAccountNo;
            if (_cursor.isNull(_cursorIndexOfBankAccountNo)) {
              _tmpBankAccountNo = null;
            } else {
              _tmpBankAccountNo = _cursor.getString(_cursorIndexOfBankAccountNo);
            }
            final String _tmpIfscCode;
            if (_cursor.isNull(_cursorIndexOfIfscCode)) {
              _tmpIfscCode = null;
            } else {
              _tmpIfscCode = _cursor.getString(_cursorIndexOfIfscCode);
            }
            final String _tmpStatus;
            _tmpStatus = _cursor.getString(_cursorIndexOfStatus);
            final String _tmpDefaultMilkType;
            _tmpDefaultMilkType = _cursor.getString(_cursorIndexOfDefaultMilkType);
            final double _tmpPendingBalance;
            _tmpPendingBalance = _cursor.getDouble(_cursorIndexOfPendingBalance);
            final long _tmpLastSyncedAt;
            _tmpLastSyncedAt = _cursor.getLong(_cursorIndexOfLastSyncedAt);
            _result = new MemberEntity(_tmpId,_tmpCenterId,_tmpMemberCode,_tmpFullName,_tmpFatherName,_tmpMobile,_tmpAltMobile,_tmpVillage,_tmpBankName,_tmpBankAccountNo,_tmpIfscCode,_tmpStatus,_tmpDefaultMilkType,_tmpPendingBalance,_tmpLastSyncedAt);
          } else {
            _result = null;
          }
          return _result;
        } finally {
          _cursor.close();
          _statement.release();
        }
      }
    }, $completion);
  }

  @NonNull
  public static List<Class<?>> getRequiredConverters() {
    return Collections.emptyList();
  }
}
